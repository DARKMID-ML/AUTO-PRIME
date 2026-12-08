package com.autoprime.service;

import com.autoprime.dto.ContactDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class WhatsAppNotificationService {

    private static final Logger LOGGER = LoggerFactory.getLogger(WhatsAppNotificationService.class);
    private static final Pattern VERSION = Pattern.compile("^v[0-9]{1,2}\\.[0-9]$");

    private final WhatsAppConfigurationService configurationService;
    private final RestClient client;
    private final String versionApi;

    @Autowired
    public WhatsAppNotificationService(WhatsAppConfigurationService configurationService,
                                      RestClient.Builder builder,
                                      @Value("${app.whatsapp.graph-api-version:v23.0}") String versionApi) {
        this(configurationService, creerClient(builder), versionApi);
    }

    WhatsAppNotificationService(WhatsAppConfigurationService configurationService,
                                RestClient client,
                                String versionApi) {
        if (!VERSION.matcher(versionApi).matches()) {
            throw new IllegalArgumentException("La version de l'API WhatsApp Meta doit être au format vNN.N.");
        }
        this.configurationService = configurationService;
        this.versionApi = versionApi;
        this.client = client;
    }

    private static RestClient creerClient(RestClient.Builder builder) {
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
        requestFactory.setReadTimeout(Duration.ofSeconds(12));
        return builder.requestFactory(requestFactory).build();
    }

    public void notifierNouveauMessage(ContactDTO contact) {
        try {
            WhatsAppConfigurationService.ParametresActifs configuration = configurationService.obtenirParametresActifs();
            if (!configuration.active()) return;
            envoyer(configuration, contact);
        } catch (RestClientException | IllegalArgumentException | IllegalStateException exception) {
            LOGGER.warn("Notification WhatsApp du nouveau message impossible ({}).", exception.getClass().getSimpleName());
        }
    }

    public void envoyerTest() {
        WhatsAppConfigurationService.ParametresActifs configuration = configurationService.obtenirParametresActifs();
        ContactDTO exemple = new ContactDTO();
        exemple.setNom("Test AutoPrime");
        exemple.setTelephone("22370000000");
        exemple.setSujet("Test de configuration WhatsApp");
        envoyer(configuration, exemple);
    }

    private void envoyer(WhatsAppConfigurationService.ParametresActifs configuration, ContactDTO contact) {
        valider(configuration);
        String contactClient = contact.getTelephone() == null || contact.getTelephone().isBlank()
                ? contact.getEmail()
                : contact.getTelephone();
        List<Map<String, String>> parametres = List.of(
                Map.of("type", "text", "text", texte(contact.getNom(), "Client", 256)),
                Map.of("type", "text", "text", texte(contactClient, "Coordonnée non fournie", 256)),
                Map.of("type", "text", "text", texte(contact.getSujet(), "Nouveau message", 256)));
        Map<String, Object> corps = Map.of(
                "messaging_product", "whatsapp",
                "to", configuration.destinataire(),
                "type", "template",
                "template", Map.of(
                        "name", configuration.modele(),
                        "language", Map.of("code", configuration.langue()),
                        "components", List.of(Map.of("type", "body", "parameters", parametres))));

        client.post()
                .uri("https://graph.facebook.com/{version}/{numero}/messages", versionApi,
                        configuration.identifiantNumero())
                .contentType(MediaType.APPLICATION_JSON)
                .headers(headers -> headers.setBearerAuth(configuration.jetonAcces()))
                .body(corps)
                .retrieve()
                .toBodilessEntity();
    }

    private static void valider(WhatsAppConfigurationService.ParametresActifs configuration) {
        if (configuration.jetonAcces() == null || configuration.jetonAcces().isBlank()) {
            throw new IllegalArgumentException("Renseignez le jeton d'accès WhatsApp dans les paramètres.");
        }
        if (configuration.identifiantNumero() == null || configuration.identifiantNumero().isBlank()) {
            throw new IllegalArgumentException("Renseignez l'identifiant du numéro WhatsApp Meta.");
        }
        if (configuration.destinataire() == null || configuration.destinataire().isBlank()) {
            throw new IllegalArgumentException("Renseignez le numéro WhatsApp destinataire.");
        }
    }

    private static String texte(String valeur, String valeurParDefaut, int limite) {
        String texte = valeur == null || valeur.isBlank() ? valeurParDefaut : valeur.trim();
        return texte.length() <= limite ? texte : texte.substring(0, limite);
    }
}
