package com.autoprime.service;

import com.autoprime.dto.VehiculeDTO;
import com.autoprime.entity.Vehicule;
import com.autoprime.mapper.VehiculeMapper;
import com.autoprime.repository.VehiculeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/**
 * Publication d'une fiche véhicule sur les réseaux sociaux.
 *
 * Facebook Page : automatique, via l'API Graph (jeton de Page déjà enregistré
 * par {@link MetaSocialService}).
 *
 * Facebook Marketplace : Meta ne propose AUCUNE API publique de dépôt
 * d'annonce (réservé aux « Marketplace Partners »). On prépare donc l'annonce
 * (texte prêt à coller, photos) et on renvoie l'URL du formulaire officiel ;
 * l'administrateur valide en un clic. La date de publication est conservée.
 */
@Service
public class PublicationVehiculeService {

    /** Formulaire officiel de dépôt d'un véhicule sur Marketplace. */
    public static final String URL_MARKETPLACE = "https://www.facebook.com/marketplace/create/vehicle";

    /** Limite d'un message de Page Facebook. */
    private static final int LIMITE_FACEBOOK = 2200;

    private final VehiculeRepository repository;
    private final MetaSocialService meta;
    private final String urlPublique;
    private final String telephone;

    public PublicationVehiculeService(VehiculeRepository repository,
                                      MetaSocialService meta,
                                      @Value("${app.public-url:http://localhost:5173}") String urlPublique,
                                      @Value("${app.public-telephone:}") String telephone) {
        this.repository = repository;
        this.meta = meta;
        String base = urlPublique == null ? "" : urlPublique.trim();
        this.urlPublique = base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
        this.telephone = telephone == null ? "" : telephone.trim();
    }

    /**
     * Publie une fiche véhicule sur les canaux demandés.
     *
     * @throws IllegalArgumentException véhicule introuvable, aucun canal choisi,
     *                                  ou Page Facebook non connectée.
     */
    @Transactional
    public Resultat publier(Long id, Demande demande) {
        if (demande == null || (!demande.facebook() && !demande.marketplace())) {
            throw new IllegalArgumentException("Choisissez au moins Facebook ou Marketplace.");
        }
        Vehicule vehicule = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Véhicule introuvable."));

        String urlFiche = urlFiche(vehicule);
        String urlImage = urlImage(vehicule);

        if (demande.facebook() && !urlPublique.startsWith("https://")) {
            throw new IllegalArgumentException(
                    "La publication Facebook exige une adresse publique HTTPS : "
                            + "renseignez SITE_PUBLIC_URL dans la configuration de l'API.");
        }

        Canal facebook = Canal.nonDemande();
        if (demande.facebook()) {
            MetaSocialService.ResultatPublication resultat = meta.publier(
                    new MetaSocialService.DemandePublication(
                            texteFacebook(vehicule, urlFiche), urlImage, urlFiche, true, false));
            MetaSocialService.CanalPublication canal = resultat.facebook();
            if (canal.succes()) {
                vehicule.setIdPublicationFacebook(canal.id());
                vehicule.setPublieFacebookLe(LocalDateTime.now());
                repository.save(vehicule);
            }
            facebook = new Canal(true, canal.succes(), canal.id(), canal.erreur());
        }

        boolean marketplace = false;
        if (demande.marketplace()) {
            vehicule.setPublieMarketplaceLe(LocalDateTime.now());
            repository.save(vehicule);
            marketplace = true;
        }

        return new Resultat(
                VehiculeMapper.toDTO(vehicule),
                facebook,
                new AnnonceMarketplace(demande.marketplace(), texteMarketplace(vehicule), URL_MARKETPLACE,
                        marketplace, imagesPubliques(vehicule)));
    }

    /** Annonce Marketplace d'une fiche existante, sans effet de bord. */
    public AnnonceMarketplace annonce(VehiculeDTO dto) {
        Vehicule vehicule = VehiculeMapper.toEntity(dto);
        return new AnnonceMarketplace(true, texteMarketplace(vehicule), URL_MARKETPLACE,
                dto.getPublieMarketplaceLe() != null, imagesPubliques(vehicule));
    }

    /* ────────────────────────── Textes ────────────────────────── */
    /** Message destiné à la Page Facebook (2200 caractères maximum). */
    String texteFacebook(Vehicule vehicule, String urlFiche) {
        List<String> blocs = new ArrayList<>();
        blocs.add("🚗 " + titre(vehicule) + (vehicule.getPrix() == null || vehicule.getPrix().isBlank()
                ? "" : " — " + vehicule.getPrix().trim()));

        String resume = lignesCaracteristiques(vehicule);
        if (!resume.isBlank()) blocs.add(resume);

        if (vehicule.getDescription() != null && !vehicule.getDescription().isBlank()) {
            blocs.add(vehicule.getDescription().trim());
        }
        if (vehicule.getAtouts() != null && !vehicule.getAtouts().isBlank()) {
            blocs.add("✅ " + vehicule.getAtouts().trim());
        }

        List<String> contact = new ArrayList<>();
        if (!urlFiche.isBlank()) contact.add("👉 Photos et détails : " + urlFiche);
        if (!telephone.isBlank()) contact.add("📞 " + telephone);
        if (!contact.isEmpty()) blocs.add(String.join("\n", contact));

        String hashtags = hashtags(vehicule);
        if (!hashtags.isBlank()) blocs.add(hashtags);

        return tronquer(String.join("\n\n", blocs), LIMITE_FACEBOOK);
    }

    /** Texte destiné au champ « Description » du formulaire Marketplace. */
    String texteMarketplace(Vehicule vehicule) {
        List<String> blocs = new ArrayList<>();
        blocs.add(titre(vehicule));
        if (vehicule.getPrix() != null && !vehicule.getPrix().isBlank()) {
            blocs.add("Prix : " + vehicule.getPrix().trim());
        }
        String resume = lignesCaracteristiques(vehicule);
        if (!resume.isBlank()) blocs.add(resume.replace("\n", " · "));
        if (vehicule.getDescription() != null && !vehicule.getDescription().isBlank()) {
            blocs.add(vehicule.getDescription().trim());
        }
        if (vehicule.getAtouts() != null && !vehicule.getAtouts().isBlank()) {
            blocs.add("Points forts : " + vehicule.getAtouts().trim());
        }
        if (!telephone.isBlank()) blocs.add("Contact : " + telephone);
        return tronquer(String.join("\n\n", blocs), LIMITE_FACEBOOK);
    }

    private static String titre(Vehicule vehicule) {
        String nom = (texte(vehicule.getMarque()) + " " + texte(vehicule.getModel())).trim();
        String annee = vehicule.getAnnee() == null ? "" : String.valueOf(vehicule.getAnnee());
        return annee.isBlank() ? nom : (nom + " " + annee);
    }

    /** « SUV · Diesel · Automatique · 45 000 km » puis « 📍 Bamako · 7 places ». */
    private static String lignesCaracteristiques(Vehicule vehicule) {
        List<String> technique = new ArrayList<>();
        for (String valeur : Arrays.asList(vehicule.getType(), vehicule.getCarburant(),
                vehicule.getTransmission(), vehicule.getKm(), vehicule.getPlaces())) {
            if (!estVide(valeur)) technique.add(valeur.trim());
        }
        List<String> lignes = new ArrayList<>();
        if (!technique.isEmpty()) lignes.add(String.join(" · ", technique));

        List<String> lieu = new ArrayList<>();
        if (!estVide(vehicule.getLocalisation())) lieu.add("📍 " + vehicule.getLocalisation().trim());
        if (!estVide(vehicule.getClimatisation())) lieu.add("Climatisation : " + vehicule.getClimatisation().trim());
        if (!lieu.isEmpty()) lignes.add(String.join(" · ", lieu));
        return String.join("\n", lignes);
    }

    private static String hashtags(Vehicule vehicule) {
        List<String> mots = new ArrayList<>();
        mots.add("AutoPrime");
        if (!estVide(vehicule.getService())) mots.add(vehicule.getService().trim().replaceAll("\\s+", ""));
        if (!estVide(vehicule.getMarque())) mots.add(vehicule.getMarque().trim().replaceAll("\\s+", ""));
        if (!estVide(vehicule.getLocalisation())) mots.add(vehicule.getLocalisation().trim().replaceAll("\\s+", ""));
        List<String> propres = new ArrayList<>();
        for (String mot : mots) {
            String nettoye = mot.replaceAll("[^\\p{L}\\p{N}]", "");
            if (!nettoye.isBlank() && !propres.contains(nettoye)) propres.add(nettoye);
        }
        return propres.stream().map(mot -> "#" + mot).reduce((a, b) -> a + " " + b).orElse("");
    }

    /* ────────────────────────── URLs ────────────────────────── */

    private String urlFiche(Vehicule vehicule) {
        return urlPublique.isBlank() ? "" : urlPublique + "/vehicule/" + vehicule.getId();
    }

    /** Première photo en URL absolue (elle sert d'image du post Facebook). */
    private String urlImage(Vehicule vehicule) {
        List<String> images = imagesPubliques(vehicule);
        return images.isEmpty() ? null : images.get(0);
    }

    /** Toutes les photos du véhicule converties en URL absolues HTTPS. */
    private List<String> imagesPubliques(Vehicule vehicule) {
        List<String> sources = new ArrayList<>();
        if (!estVide(vehicule.getImage())) sources.add(vehicule.getImage().trim());
        if (!estVide(vehicule.getPhotos())) {
            Arrays.stream(vehicule.getPhotos().split(","))
                    .map(String::trim)
                    .filter(morceau -> !morceau.isEmpty())
                    .forEach(sources::add);
        }
        return sources.stream()
                .map(this::absolue)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
    }

    private String absolue(String source) {
        if (source.startsWith("http://") || source.startsWith("https://")) return source;
        if (urlPublique.isBlank()) return null;
        return urlPublique + (source.startsWith("/") ? source : "/" + source);
    }

    /* ────────────────────────── Utilitaires ────────────────────────── */

    private static boolean estVide(String valeur) {
        return valeur == null || valeur.isBlank();
    }

    private static String texte(String valeur) {
        return valeur == null ? "" : valeur.trim();
    }

    private static String tronquer(String valeur, int limite) {
        return valeur.length() <= limite ? valeur : valeur.substring(0, limite - 1).trim() + "…";
    }

    /* ────────────────────────── Types échangés ────────────────────────── */

    /** Choix de l'administrateur au moment de l'enregistrement. */
    public record Demande(boolean facebook, boolean marketplace) { }

    /** Résultat d'un canal : Facebook est automatique, Marketplace est préparé. */
    public record Canal(boolean demande, boolean succes, String id, String erreur) {
        static Canal nonDemande() { return new Canal(false, false, null, null); }
    }

    /** Annonce Marketplace prête à coller, avec les photos absolues. */
    public record AnnonceMarketplace(boolean demande, String texte, String url, boolean publie, List<String> images) { }

    /** Réponse complète : la fiche à jour + l'état des deux canaux. */
    public record Resultat(VehiculeDTO vehicule, Canal facebook, AnnonceMarketplace marketplace) { }
}
