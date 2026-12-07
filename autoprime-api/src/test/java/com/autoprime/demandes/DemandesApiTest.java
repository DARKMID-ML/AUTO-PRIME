package com.autoprime.demandes;

import com.autoprime.ApiTestSupport;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * API demandes clients :
 *   POST /api/demandes/location · /api/demandes/essai · /api/sinistres  (public)
 *   GET / PATCH                                                          (compte connecté)
 */
class DemandesApiTest extends ApiTestSupport {

    private static List<Map<String, Object>> permis() {
        return List.of(Map.of(
                "type", "permis",
                "libelle", "Permis de conduire",
                "nomFichier", "permis.jpg",
                "taille", 245760));
    }

    private long creerLocation() throws Exception {
        String reponse = mockMvc.perform(post("/api/demandes/location")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "client", "Awa Traoré",
                                "telephone", "+223 70 00 00 00",
                                "email", "awa@example.com",
                                "vehicule", "Mercedes-Benz Classe S",
                                "dateDebut", "2026-12-01",
                                "dateFin", "2026-12-05",
                                "jours", 4,
                                "justificatifs", permis()))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(reponse).get("id").asLong();
    }

    @Test
    @DisplayName("le formulaire public crée une demande de location « en_attente »")
    void locationPublique() throws Exception {
        mockMvc.perform(post("/api/demandes/location")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "client", "Awa Traoré",
                                "telephone", "+223 70 00 00 00",
                                "vehicule", "Mercedes-Benz Classe S",
                                "dateDebut", "2026-12-01",
                                "dateFin", "2026-12-05",
                                "jours", 4,
                                "justificatifs", permis()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.statut").value("en_attente"))
                .andExpect(jsonPath("$.jours").value(4))
                .andExpect(jsonPath("$.justificatifs[0].type").value("permis"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty());
    }

    @Test
    @DisplayName("la demande sans nom est refusée en 400")
    void locationInvalide() throws Exception {
        mockMvc.perform(post("/api/demandes/location")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "telephone", "+223 70 00 00 00",
                                "vehicule", "Mercedes-Benz Classe S",
                                "dateDebut", "2026-12-01",
                                "dateFin", "2026-12-05"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("la liste des demandes exige une session")
    void lectureReservee() throws Exception {
        mockMvc.perform(get("/api/demandes/location"))
                .andExpect(status().isUnauthorized());

        creerLocation();

        mockMvc.perform(get("/api/demandes/location").header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].client").value("Awa Traoré"));
    }

    @Test
    @DisplayName("un refus enregistre le motif, une validation l'efface")
    void decisionLocation() throws Exception {
        String token = tokenDev();
        long id = creerLocation();

        mockMvc.perform(patch("/api/demandes/location/{id}/statut", id)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of("statut", "refusee", "motifRefus", "Véhicule déjà loué"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("refusee"))
                .andExpect(jsonPath("$.motifRefus").value("Véhicule déjà loué"));

        mockMvc.perform(patch("/api/demandes/location/{id}/statut", id)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of("statut", "validee"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("validee"))
                .andExpect(jsonPath("$.motifRefus").doesNotExist());
    }

    @Test
    @DisplayName("un statut sur une demande inconnue renvoie 404")
    void statutInconnu() throws Exception {
        mockMvc.perform(patch("/api/demandes/essai/{id}/statut", 9999)
                        .header("Authorization", bearer(tokenDev()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of("statut", "validee"))))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("la demande d'essai publique est enregistrée « en_attente »")
    void essaiPublic() throws Exception {
        mockMvc.perform(post("/api/demandes/essai")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "client", "Moussa Diarra",
                                "telephone", "+223 74 88 20 10",
                                "vehicule", "Toyota Hilux 2024",
                                "dateEssai", "2026-12-10"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("en_attente"))
                .andExpect(jsonPath("$.dateEssai").value("2026-12-10"));

        mockMvc.perform(get("/api/demandes/essai").header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    @DisplayName("la déclaration de sinistre est publique et démarre « recue »")
    void sinistrePublic() throws Exception {
        mockMvc.perform(post("/api/sinistres")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "client", "Awa Traoré",
                                "telephone", "+223 70 00 00 00",
                                "vehicule", "Mercedes-Benz Classe S",
                                "dateIncident", "2026-11-20",
                                "description", "Rayure sur le pare-chocs arrière",
                                "gravite", "mineure",
                                "justificatifs", permis()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("recue"))
                .andExpect(jsonPath("$.gravite").value("mineure"));

        mockMvc.perform(post("/api/sinistres")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "client", "Awa Traoré",
                                "telephone", "+223 70 00 00 00",
                                "vehicule", "Mercedes-Benz Classe S",
                                "dateIncident", "2026-11-20"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("l'admin met un sinistre en examen puis le refuse avec une réponse")
    void decisionSinistre() throws Exception {
        String token = tokenDev();
        String reponse = mockMvc.perform(post("/api/sinistres")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of(
                                "client", "Awa Traoré",
                                "telephone", "+223 70 00 00 00",
                                "vehicule", "Mercedes-Benz Classe S",
                                "dateIncident", "2026-11-20",
                                "description", "Pare-chocs arrière enfoncé"))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(reponse).get("id").asLong();

        mockMvc.perform(patch("/api/sinistres/{id}/statut", id)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(Map.of("statut", "refusee", "decision", "Dégât antérieur à la location"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("refusee"))
                .andExpect(jsonPath("$.decision").value("Dégât antérieur à la location"));
    }
}
