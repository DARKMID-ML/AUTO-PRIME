package com.autoprime.parametres;

import com.autoprime.ApiTestSupport;
import com.autoprime.entity.ConfigurationSmtp;
import com.autoprime.repository.ConfigurationSmtpRepository;
import com.autoprime.service.SmtpConfigurationService;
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

class SmtpConfigurationApiTest extends ApiTestSupport {

    @Autowired
    private ConfigurationSmtpRepository repository;

    @Autowired
    private SmtpConfigurationService configurationService;

    @Test
    @DisplayName("la configuration SMTP est privée et ses secrets ne sont jamais renvoyés")
    void configurationPriveeEtSecretMasque() throws Exception {
        mockMvc.perform(get("/api/admin/smtp"))
                .andExpect(status().isUnauthorized());

        String secret = "mot-de-passe-de-demo";
        String corps = corps(Map.of(
                "active", false,
                "hote", "smtp.example.invalid",
                "port", 587,
                "utilisateur", "demo@example.invalid",
                "expediteur", "no-reply@example.invalid",
                "destinataire", "contact@example.invalid",
                "authentification", true,
                "startTls", true,
                "motDePasse", secret,
                "supprimerMotDePasse", false));

        mockMvc.perform(put("/api/admin/smtp")
                        .header("Authorization", bearer(tokenDev()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motDePasseConfigure").value(true))
                .andExpect(jsonPath("$.motDePasse").doesNotExist());

        ConfigurationSmtp enBase = repository.findById(1L).orElseThrow();
        assertThat(enBase.getMotDePasseChiffre()).isNotEqualTo(secret);
        assertEquals(secret, configurationService.obtenirParametresActifs().motDePasse());

        mockMvc.perform(get("/api/admin/smtp")
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motDePasseConfigure").value(true))
                .andExpect(jsonPath("$.motDePasse").doesNotExist());

        mockMvc.perform(get("/api/site/parametres"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.smtp").doesNotExist());
    }

    @Test
    @DisplayName("une configuration SMTP invalide est refusée")
    void hoteInvalide() throws Exception {
        mockMvc.perform(put("/api/admin/smtp")
                        .header("Authorization", bearer(tokenDev()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "active", false,
                                "hote", "serveur smtp",
                                "port", 587,
                                "utilisateur", "demo@example.invalid",
                                "expediteur", "no-reply@example.invalid",
                                "destinataire", "contact@example.invalid",
                                "authentification", true,
                                "startTls", true,
                                "motDePasse", "",
                                "supprimerMotDePasse", false))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").value("Le serveur SMTP doit être un nom d'hôte valide."));
    }

    @Test
    @DisplayName("l'envoi de test exige un compte autorisé")
    void testSmtpReserve() throws Exception {
        mockMvc.perform(post("/api/admin/smtp/test")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@example.invalid\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("un secret SMTP illisible n'empêche pas de conserver un message entrant")
    void contactConserveSiSecretSmtpIllisible() throws Exception {
        ConfigurationSmtp configuration = new ConfigurationSmtp();
        configuration.setActive(true);
        configuration.setHote("smtp.example.invalid");
        configuration.setPort(587);
        configuration.setUtilisateur("demo@example.invalid");
        configuration.setExpediteur("no-reply@example.invalid");
        configuration.setDestinataire("contact@example.invalid");
        configuration.setAuthentification(true);
        configuration.setStartTls(true);
        configuration.setMotDePasseChiffre("secret-illisible");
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
}
