package com.autoprime.service;

import com.autoprime.entity.ConfigurationMetaCompte;
import com.autoprime.repository.ConfigurationMetaCompteRepository;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.security.SecureRandom;
import java.util.regex.Pattern;

@Service
public class MetaSocialService {

    private static final String GRAPH_URL = "https://graph.facebook.com";
    private static final String LOGIN_URL = "https://www.facebook.com";
    private static final Pattern VERSION = Pattern.compile("^v[0-9]{1,2}\\.[0-9]$");
    private static final Pattern IDENTIFIANT_META = Pattern.compile("^[0-9]{1,64}$");
    private static final int TAILLE_ETAT = 32;
    private static final Duration DUREE_ETAT = Duration.ofMinutes(10);

    private final ConfigurationMetaCompteRepository repository;
    private final SecretChiffrementService chiffrement;
    private final RestClient client;
    private final String appId;
    private final String appSecret;
    private final String versionApi;
    private final String uriRetour;
    private final String urlAdmin;
    private final SecureRandom aleatoire = new SecureRandom();
    private final ConcurrentHashMap<String, Instant> etatsEnAttente = new ConcurrentHashMap<>();

    @Autowired
    public MetaSocialService(ConfigurationMetaCompteRepository repository,
                             SecretChiffrementService chiffrement,
                             RestClient.Builder builder,
                             @Value("${app.meta.app-id:}") String appId,
                             @Value("${app.meta.app-secret:}") String appSecret,
                             @Value("${app.meta.graph-api-version:v27.0}") String versionApi,
                             @Value("${app.meta.redirect-uri:http://localhost:8081/api/admin/meta/callback}") String uriRetour,
                             @Value("${app.meta.frontend-url:http://localhost:5173/admin/parametres}") String urlAdmin) {
        this(repository, chiffrement, creerClient(builder), appId, appSecret, versionApi, uriRetour, urlAdmin);
    }

    MetaSocialService(ConfigurationMetaCompteRepository repository,
                      SecretChiffrementService chiffrement,
                      RestClient client,
                      String appId,
                      String appSecret,
                      String versionApi,
                      String uriRetour,
                      String urlAdmin) {
        if (!VERSION.matcher(versionApi).matches()) {
            throw new IllegalArgumentException("La version de l'API Graph Meta doit être au format vNN.N.");
        }
        this.repository = repository;
        this.chiffrement = chiffrement;
        this.client = client;
        this.appId = appId == null ? "" : appId.trim();
        this.appSecret = appSecret == null ? "" : appSecret.trim();
        this.versionApi = versionApi;
        this.uriRetour = uriRetour;
        this.urlAdmin = urlAdmin;
    }

    private static RestClient creerClient(RestClient.Builder builder) {
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
        requestFactory.setReadTimeout(Duration.ofSeconds(15));
        return builder.clone().requestFactory(requestFactory).build();
    }

    @Transactional(readOnly = true)
    public ConfigurationPublique lire() {
        List<Compte> comptes = repository.findAllByOrderByNomPageAsc().stream()
                .map(compte -> new Compte(compte.getIdPage(), compte.getNomPage(), compte.getIdInstagram(),
                        compte.getNomInstagram(), compte.isSelectionne()))
                .toList();
        return new ConfigurationPublique(appConfigure(), uriRetour, comptes);
    }

    public String creerUrlAutorisation() {
        verifierConfigurationApp();
        nettoyerEtatsExpires();
        byte[] alea = new byte[TAILLE_ETAT];
        aleatoire.nextBytes(alea);
        String etat = Base64.getUrlEncoder().withoutPadding().encodeToString(alea);
        etatsEnAttente.put(etat, Instant.now().plus(DUREE_ETAT));

        return UriComponentsBuilder.fromUriString(LOGIN_URL)
                .pathSegment(versionApi, "dialog", "oauth")
                .queryParam("client_id", appId)
                .queryParam("redirect_uri", uriRetour)
                .queryParam("response_type", "code")
                .queryParam("scope", "pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish")
                .queryParam("state", etat)
                .build().encode().toUriString();
    }

    @Transactional
    public void traiterCallback(String code, String etat, String erreurMeta) {
        if (etat == null || etat.isBlank()) throw new IllegalArgumentException("État OAuth Meta manquant.");
        Instant expiration = etatsEnAttente.remove(etat);
        if (expiration == null || expiration.isBefore(Instant.now())) {
            throw new IllegalArgumentException("La demande de connexion Meta a expiré ou a déjà été utilisée. Réessayez.");
        }
        if (erreurMeta != null && !erreurMeta.isBlank()) {
            throw new IllegalArgumentException("La connexion Meta a été annulée.");
        }
        if (code == null || code.isBlank() || code.length() > 4096) {
            throw new IllegalArgumentException("Meta n'a pas renvoyé de code d'autorisation valide.");
        }
        verifierConfigurationApp();

        JsonNode codeEchange = demanderJeton(Map.of(
                "client_id", appId,
                "client_secret", appSecret,
                "redirect_uri", uriRetour,
                "code", code));
        String jetonCourt = texte(codeEchange, "access_token");
        if (jetonCourt.isBlank()) throw new IllegalStateException("Meta n'a pas renvoyé de jeton d'accès.");

        JsonNode echangeLong = demanderJeton(Map.of(
                "grant_type", "fb_exchange_token",
                "client_id", appId,
                "client_secret", appSecret,
                "fb_exchange_token", jetonCourt));
        String jetonLong = texte(echangeLong, "access_token");
        if (jetonLong.isBlank()) throw new IllegalStateException("Meta n'a pas renvoyé de jeton longue durée.");

        JsonNode comptesMeta = client.get()
                .uri(UriComponentsBuilder.fromUriString(GRAPH_URL)
                        .pathSegment(versionApi, "me", "accounts")
                        .queryParam("fields", "id,name,access_token,instagram_business_account{id,username}")
                        .queryParam("limit", 100)
                        .build().encode().toUri())
                .headers(headers -> headers.setBearerAuth(jetonLong))
                .retrieve().body(JsonNode.class);

        List<ConfigurationMetaCompte> comptes = extraireComptes(comptesMeta);
        if (comptes.isEmpty()) {
            throw new IllegalStateException("Aucune Page Facebook administrable n'a été accordée à l'application Meta.");
        }
        chiffrement.verifierCleChiffrement();
        repository.deleteAll();
        repository.flush();
        repository.saveAll(comptes);
    }

    private JsonNode demanderJeton(java.util.Map<String, String> parametres) {
        UriComponentsBuilder uri = UriComponentsBuilder.fromUriString(GRAPH_URL)
                .pathSegment(versionApi, "oauth", "access_token");
        parametres.forEach(uri::queryParam);
        return client.get().uri(uri.build().encode().toUri()).retrieve().body(JsonNode.class);
    }

    private List<ConfigurationMetaCompte> extraireComptes(JsonNode reponse) {
        List<ConfigurationMetaCompte> comptes = new ArrayList<>();
        JsonNode donnees = reponse == null ? null : reponse.path("data");
        if (donnees == null || !donnees.isArray()) return comptes;

        for (JsonNode page : donnees) {
            String idPage = texte(page, "id");
            String nomPage = texte(page, "name");
            String jetonPage = texte(page, "access_token");
            if (!IDENTIFIANT_META.matcher(idPage).matches() || nomPage.isBlank() || jetonPage.isBlank()) continue;
            JsonNode instagram = page.path("instagram_business_account");
            String idInstagram = texte(instagram, "id");
            String nomInstagram = texte(instagram, "username");
            if (!IDENTIFIANT_META.matcher(idInstagram).matches()) {
                idInstagram = null;
                nomInstagram = null;
            }
            comptes.add(new ConfigurationMetaCompte(idPage, tronquer(nomPage, 255), idInstagram,
                    tronquerOuNull(nomInstagram, 255), chiffrement.chiffrer(jetonPage), comptes.isEmpty()));
        }
        return comptes;
    }

    @Transactional
    public ConfigurationPublique selectionner(String idPage) {
        if (idPage == null || !IDENTIFIANT_META.matcher(idPage.trim()).matches()) {
            throw new IllegalArgumentException("Identifiant de Page Meta invalide.");
        }
        List<ConfigurationMetaCompte> comptes = repository.findAll();
        if (comptes.stream().noneMatch(compte -> compte.getIdPage().equals(idPage.trim()))) {
            throw new IllegalArgumentException("Cette Page n'est pas connectée à AutoPrime.");
        }
        comptes.forEach(compte -> compte.setSelectionne(compte.getIdPage().equals(idPage.trim())));
        repository.saveAll(comptes);
        return lire();
    }

    @Transactional
    public void deconnecter() {
        repository.deleteAll();
    }

    public ResultatPublication publier(DemandePublication demande) {
        validerPublication(demande);
        ConfigurationMetaCompte compte = repository.findFirstBySelectionneTrue()
                .orElseThrow(() -> new IllegalArgumentException("Connectez et sélectionnez une Page Facebook avant de publier."));
        String jeton = chiffrement.dechiffrer(compte.getJetonPageChiffre());
        CanalPublication facebook = demande.facebook()
                ? publierFacebook(compte.getIdPage(), jeton, demande)
                : CanalPublication.nonDemande();
        CanalPublication instagram = demande.instagram()
                ? publierInstagram(compte.getIdInstagram(), jeton, demande)
                : CanalPublication.nonDemande();
        return new ResultatPublication(facebook, instagram);
    }

    private CanalPublication publierFacebook(String idPage, String jeton, DemandePublication demande) {
        try {
            boolean photo = demande.urlImage() != null && !demande.urlImage().isBlank();
            MultiValueMap<String, String> formulaire = new LinkedMultiValueMap<>();
            if (photo) {
                formulaire.add("url", demande.urlImage().trim());
                formulaire.add("caption", demande.message().trim());
                formulaire.add("published", "true");
            } else {
                formulaire.add("message", demande.message().trim());
                if (demande.urlLien() != null && !demande.urlLien().isBlank()) {
                    formulaire.add("link", demande.urlLien().trim());
                }
            }
            JsonNode reponse = client.post()
                    .uri(graphUri(idPage, photo ? "photos" : "feed"))
                    .headers(headers -> headers.setBearerAuth(jeton))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(formulaire)
                    .retrieve().body(JsonNode.class);
            return CanalPublication.reussie(texte(reponse, "id"));
        } catch (RestClientException exception) {
            return CanalPublication.echouee("Meta a refusé la publication Facebook. Vérifiez les permissions et la Page connectée.");
        }
    }

    private CanalPublication publierInstagram(String idInstagram, String jeton, DemandePublication demande) {
        try {
            MultiValueMap<String, String> formulaire = new LinkedMultiValueMap<>();
            formulaire.add("image_url", demande.urlImage().trim());
            formulaire.add("caption", demande.message().trim());
            JsonNode conteneur = client.post()
                    .uri(graphUri(idInstagram, "media"))
                    .headers(headers -> headers.setBearerAuth(jeton))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(formulaire)
                    .retrieve().body(JsonNode.class);
            String idConteneur = texte(conteneur, "id");
            if (idConteneur.isBlank()) return CanalPublication.echouee("Meta n'a pas préparé l'image Instagram.");

            MultiValueMap<String, String> publication = new LinkedMultiValueMap<>();
            publication.add("creation_id", idConteneur);
            JsonNode reponse = client.post()
                    .uri(graphUri(idInstagram, "media_publish"))
                    .headers(headers -> headers.setBearerAuth(jeton))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(publication)
                    .retrieve().body(JsonNode.class);
            return CanalPublication.reussie(texte(reponse, "id"));
        } catch (RestClientException exception) {
            return CanalPublication.echouee("Meta a refusé la publication Instagram. Vérifiez le compte professionnel, l'image et les permissions.");
        }
    }

    private URI graphUri(String id, String edge) {
        return UriComponentsBuilder.fromUriString(GRAPH_URL)
                .pathSegment(versionApi, id, edge).build().encode().toUri();
    }

    private void validerPublication(DemandePublication demande) {
        if (demande == null || demande.message() == null || demande.message().isBlank()
                || demande.message().trim().length() > 2200) {
            throw new IllegalArgumentException("Le texte doit contenir entre 1 et 2 200 caractères.");
        }
        if (!demande.facebook() && !demande.instagram()) {
            throw new IllegalArgumentException("Sélectionnez Facebook, Instagram ou les deux.");
        }
        String image = urlHttps(demande.urlImage(), "L'image");
        String lien = urlHttps(demande.urlLien(), "Le lien");
        if (demande.instagram()) {
            if (image == null) throw new IllegalArgumentException("Instagram nécessite une URL d'image JPEG publique en HTTPS.");
            String chemin = URI.create(image).getPath().toLowerCase();
            if (!chemin.endsWith(".jpg") && !chemin.endsWith(".jpeg")) {
                throw new IllegalArgumentException("Instagram accepte ici uniquement une image JPEG (.jpg ou .jpeg).");
            }
        }
        if (demande.urlImage() != null && !demande.urlImage().isBlank() && image == null) {
            throw new IllegalArgumentException("L'URL d'image est invalide.");
        }
        if (demande.urlLien() != null && !demande.urlLien().isBlank() && lien == null) {
            throw new IllegalArgumentException("L'URL du lien est invalide.");
        }
        if (demande.instagram() && repository.findFirstBySelectionneTrue()
                .map(compte -> compte.getIdInstagram() == null || compte.getIdInstagram().isBlank()).orElse(false)) {
            throw new IllegalArgumentException("La Page sélectionnée n'est pas liée à un compte Instagram professionnel.");
        }
    }

    private static String urlHttps(String valeur, String libelle) {
        if (valeur == null || valeur.isBlank()) return null;
        try {
            URI uri = URI.create(valeur.trim());
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null
                    || uri.getUserInfo() != null || "localhost".equalsIgnoreCase(uri.getHost())
                    || uri.getHost().endsWith(".local")) {
                throw new IllegalArgumentException(libelle + " doit être une URL publique HTTPS.");
            }
            return uri.toString();
        } catch (IllegalArgumentException exception) {
            if (exception.getMessage() != null && exception.getMessage().startsWith(libelle)) throw exception;
            throw new IllegalArgumentException(libelle + " doit être une URL publique HTTPS.");
        }
    }

    public URI urlAdmin(boolean succes) {
        return UriComponentsBuilder.fromUriString(urlAdmin)
                .replaceQueryParam("meta")
                .queryParam("meta", succes ? "connected" : "error")
                .build().encode().toUri();
    }

    private void verifierConfigurationApp() {
        if (!appConfigure()) {
            throw new IllegalArgumentException("Configurez META_APP_ID et META_APP_SECRET dans l'environnement de l'API, puis redémarrez-la.");
        }
        if (!IDENTIFIANT_META.matcher(appId).matches()) {
            throw new IllegalArgumentException("META_APP_ID doit être l'identifiant numérique de votre application Meta.");
        }
        verifierUri(uriRetour, "META_REDIRECT_URI");
        verifierUri(urlAdmin, "META_FRONTEND_URL");
    }

    private boolean appConfigure() {
        return appId != null && !appId.isBlank() && appSecret != null && !appSecret.isBlank();
    }

    private static void verifierUri(String valeur, String nom) {
        try {
            URI uri = URI.create(valeur);
            if (!("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))
                    || uri.getHost() == null || uri.getUserInfo() != null) throw new IllegalArgumentException();
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException(nom + " doit être une URL HTTP(S) absolue.");
        }
    }

    private void nettoyerEtatsExpires() {
        Instant maintenant = Instant.now();
        etatsEnAttente.entrySet().removeIf(entree -> entree.getValue().isBefore(maintenant));
    }

    private static String texte(JsonNode objet, String champ) {
        JsonNode valeur = objet == null ? null : objet.get(champ);
        return valeur == null || valeur.isNull() ? "" : valeur.asText("");
    }

    private static String tronquer(String valeur, int limite) {
        return valeur.length() <= limite ? valeur : valeur.substring(0, limite);
    }

    private static String tronquerOuNull(String valeur, int limite) {
        return valeur == null || valeur.isBlank() ? null : tronquer(valeur, limite);
    }

    public record ConfigurationPublique(boolean appConfiguree, String uriRetour, List<Compte> comptes) { }
    public record Compte(String idPage, String nomPage, String idInstagram, String nomInstagram, boolean selectionne) { }
    public record DemandeSelection(String idPage) { }
    public record DemandePublication(String message, String urlImage, String urlLien, boolean facebook, boolean instagram) { }
    public record ResultatPublication(CanalPublication facebook, CanalPublication instagram) { }
    public record CanalPublication(boolean demande, boolean succes, String id, String erreur) {
        static CanalPublication nonDemande() { return new CanalPublication(false, false, null, null); }
        static CanalPublication reussie(String id) { return new CanalPublication(true, true, id, null); }
        static CanalPublication echouee(String erreur) { return new CanalPublication(true, false, null, erreur); }
    }
}
