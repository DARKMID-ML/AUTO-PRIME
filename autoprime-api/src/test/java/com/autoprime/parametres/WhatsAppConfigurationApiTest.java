package com.autoprime.parametres;

import com.autoprime.ApiTestSupport;
import com.autoprime.entity.ConfigurationWhatsApp;
import com.autoprime.repository.ConfigurationWhatsAppRepository;
import com.autoprime.service.WhatsAppConfigurationService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class WhatsAppConfigurationApiTest extends ApiTestSupport {

    @Autowired
    private ConfigurationWhatsAppRepository repository;

    @Autowired
    private WhatsAppConfigurationService configurationService;

    @Test
    @DisplayName("la configuration WhatsApp est privée et le jeton n'est jamais renvoyé")
    void configurationPriveeEtJetonMasque() throws Exception {
        mockMvc.perform(get("/api/admin/whatsapp"))
                .andExpect(status().isUnauthorized());

        String secret = "jeton-meta-de-demonstration";
        mockMvc.perform(put("/api/admin/whatsapp")
                        .header("Authorization", bearer(tokenDev()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(configuration(secret, "22370000000"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jetonConfigure").value(true))
                .andExpect(jsonPath("$.jetonAcces").doesNotExist());

        ConfigurationWhatsApp enBase = repository.findById(1L).orElseThrow();
        assertThat(enBase.getJetonChiffre()).isNotEqualTo(secret);
        assertEquals(secret, configurationService.obtenirParametresActifs().jetonAcces());

        mockMvc.perform(get("/api/admin/whatsapp")
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jetonConfigure").value(true))
                .andExpect(jsonPath("$.jetonAcces").doesNotExist());
    }

    @Test
    @DisplayName("un destinataire WhatsApp qui n'est pas au format international est refusé")
    void destinataireInvalide() throws Exception {
        mockMvc.perform(put("/api/admin/whatsapp")
                        .header("Authorization", bearer(tokenDev()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(configuration("", "223 7000"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").value("Le destinataire WhatsApp doit être au format international (E.164)."));
    }

    @Test
    @DisplayName("l'envoi de test WhatsApp exige un compte autorisé")
    void testWhatsAppReserve() throws Exception {
        mockMvc.perform(post("/api/admin/whatsapp/test"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("l'envoi de test WhatsApp refuse une configuration sans jeton")
    void testWhatsAppSansJetonRefuse() throws Exception {
        mockMvc.perform(post("/api/admin/whatsapp/test")
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").value("Renseignez le jeton d'accès WhatsApp dans les paramètres."));
    }

    @Test
    @DisplayName("un jeton WhatsApp illisible n'empêche pas d'enregistrer un nouveau contact")
    void contactConserveSiJetonWhatsAppIllisible() throws Exception {
        ConfigurationWhatsApp configuration = new ConfigurationWhatsApp();
        configuration.setActive(true);
        configuration.setIdentifiantNumero("123456789012345");
        configuration.setDestinataire("22370000000");
        configuration.setModele("autoprime_nouveau_contact");
        configuration.setLangue("fr");
        configuration.setJetonChiffre("secret-illisible");
        repository.save(configuration);

        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "nom", "Client de démonstration",
                                "email", "client@example.invalid",
                                "message", "Je souhaite être rappelé."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.message").value("Je souhaite être rappelé."));
    }

    private static Map<String, Object> configuration(String jeton, String destinataire) {
        return Map.of(
                "active", false,
                "identifiantNumero", "123456789012345",
                "destinataire", destinataire,
                "modele", "autoprime_nouveau_contact",
                "langue", "fr",
                "jetonAcces", jeton,
                "supprimerJeton", false);
    }
}
