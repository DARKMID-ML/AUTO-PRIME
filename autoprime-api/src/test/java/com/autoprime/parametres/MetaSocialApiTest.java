package com.autoprime.parametres;

import com.autoprime.ApiTestSupport;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@TestPropertySource(properties = {
        "app.meta.app-id=1234567890",
        "app.meta.app-secret=secret-de-test",
        "app.meta.graph-api-version=v27.0",
        "app.meta.redirect-uri=http://localhost:8081/api/admin/meta/callback",
        "app.meta.frontend-url=http://localhost:5173/admin/parametres"
})
class MetaSocialApiTest extends ApiTestSupport {

    @Test
    @DisplayName("les réglages Meta et le démarrage OAuth sont réservés aux rôles autorisés")
    void routesPriveesEtConnexionOAuth() throws Exception {
        mockMvc.perform(get("/api/admin/meta"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/admin/meta/connect"))
                .andExpect(status().isUnauthorized());

        String configuration = mockMvc.perform(get("/api/admin/meta")
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.appConfiguree").value(true))
                .andExpect(jsonPath("$.comptes").isEmpty())
                .andExpect(jsonPath("$.appSecret").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        assertThat(configuration).doesNotContain("secret-de-test");
        assertThat(configuration).doesNotContain("instagram");

        String reponse = mockMvc.perform(post("/api/admin/meta/connect")
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertThat(reponse)
                .contains("https://www.facebook.com/v27.0/dialog/oauth")
                .contains("pages_manage_posts")
                .doesNotContain("instagram")
                .contains("state=");
        assertThat(reponse).doesNotContain("secret-de-test");
    }

    @Test
    @DisplayName("le callback OAuth est accessible sans session mais rejette un état absent ou falsifié")
    void callbackPublicMaisProtegeParEtat() throws Exception {
        mockMvc.perform(get("/api/admin/meta/callback"))
                .andExpect(status().isFound())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("Location", org.hamcrest.Matchers.containsString("meta=error")));

        mockMvc.perform(get("/api/admin/meta/callback").param("state", "etat-inconnu"))
                .andExpect(status().isFound())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("Location", org.hamcrest.Matchers.containsString("meta=error")));
    }

    @Test
    @DisplayName("publier exige une session admin et un compte Meta connecté")
    void publicationProtegeeEtSansCompteRefusee() throws Exception {
        Map<String, Object> demande = Map.of(
                "message", "Annonce de démonstration",
                "urlImage", "",
                "urlLien", "",
                "facebook", true);

        mockMvc.perform(post("/api/admin/meta/publier")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(demande)))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/admin/meta/publier")
                        .header("Authorization", bearer(tokenDev()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corps(demande)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").value("Connectez et sélectionnez une Page Facebook avant de publier."));
    }
}
