package com.autoprime.service;

import com.autoprime.entity.ConfigurationMetaCompte;
import com.autoprime.repository.ConfigurationMetaCompteRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.hamcrest.Matchers.containsString;

class MetaSocialServiceTest {

    private final ConfigurationMetaCompteRepository repository = mock(ConfigurationMetaCompteRepository.class);
    private final SecretChiffrementService chiffrement = mock(SecretChiffrementService.class);

    @Test
    void urlOAuthDemandeUniquementLesPermissionsDePublication() {
        MetaSocialService service = service();

        String url = service.creerUrlAutorisation();

        assertThat(url)
                .startsWith("https://www.facebook.com/v27.0/dialog/oauth?")
                .contains("client_id=1234567890")
                .contains("pages_show_list")
                .contains("pages_manage_posts")
                .contains("instagram_basic")
                .contains("instagram_content_publish")
                .contains("state=");
        assertThat(url).doesNotContain("client_secret");
    }

    @Test
    void callbackRejetteUnEtatNonDemarreParAutoPrime() {
        MetaSocialService service = service();

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> service.traiterCallback("code", "etat-falsifie", null));

        assertThat(exception).hasMessageContaining("expiré ou a déjà été utilisée");
    }

    @Test
    void publicationInstagramRefuseUneImageAbsente() {
        MetaSocialService service = service();

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> service.publier(new MetaSocialService.DemandePublication(
                        "Présentation d'un véhicule", "", "", false, true)));

        assertThat(exception).hasMessageContaining("Instagram nécessite une URL d'image JPEG publique en HTTPS");
    }

    @Test
    void applicationSansIdentifiantsNePeutPasDemarrerOAuth() {
        MetaSocialService service = new MetaSocialService(repository, chiffrement, RestClient.builder().build(),
                "", "", "v27.0", "http://localhost:8081/api/admin/meta/callback",
                "http://localhost:5173/admin/parametres");

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                service::creerUrlAutorisation);

        assertThat(exception).hasMessageContaining("META_APP_ID et META_APP_SECRET");
    }

    @Test
    void callbackEchangeLesJetonsEtNePersisteQueLeJetonChiffre() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer serveur = MockRestServiceServer.bindTo(builder).build();
        when(chiffrement.chiffrer("jeton-page-en-clair")).thenReturn("jeton-page-chiffre");
        MetaSocialService service = new MetaSocialService(repository, chiffrement, builder.build(),
                "1234567890", "secret-de-test", "v27.0",
                "http://localhost:8081/api/admin/meta/callback",
                "http://localhost:5173/admin/parametres");

        Matcher etat = Pattern.compile("[?&]state=([^&]+)").matcher(service.creerUrlAutorisation());
        assertThat(etat.find()).isTrue();

        serveur.expect(requestTo(containsString("code=code-test")))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("{\"access_token\":\"jeton-utilisateur-court\"}", MediaType.APPLICATION_JSON));
        serveur.expect(requestTo(containsString("grant_type=fb_exchange_token")))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("{\"access_token\":\"jeton-utilisateur-long\"}", MediaType.APPLICATION_JSON));
        serveur.expect(requestTo(containsString("/v27.0/me/accounts")))
                .andExpect(method(HttpMethod.GET))
                .andExpect(header("Authorization", "Bearer jeton-utilisateur-long"))
                .andRespond(withSuccess("""
                        {"data":[{"id":"1234","name":"AutoPrime Page","access_token":"jeton-page-en-clair",
                          "instagram_business_account":{"id":"5678","username":"autoprime"}}]}
                        """, MediaType.APPLICATION_JSON));

        service.traiterCallback("code-test", etat.group(1), null);

        verify(repository).deleteAll();
        verify(repository).flush();
        verify(repository).saveAll(argThat(comptes -> {
            ConfigurationMetaCompte compte = comptes.iterator().next();
            return compte.getIdPage().equals("1234")
                    && compte.getIdInstagram().equals("5678")
                    && compte.getJetonPageChiffre().equals("jeton-page-chiffre")
                    && compte.isSelectionne();
        }));
        serveur.verify();
    }

    @Test
    void unePublicationFacebookEtInstagramUtiliseLeJetonServeur() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer serveur = MockRestServiceServer.bindTo(builder).build();
        ConfigurationMetaCompte compte = new ConfigurationMetaCompte(
                "1234", "AutoPrime Page", "5678", "autoprime", "jeton-chiffre", true);
        when(repository.findFirstBySelectionneTrue()).thenReturn(Optional.of(compte));
        when(chiffrement.dechiffrer("jeton-chiffre")).thenReturn("page-token-test");
        MetaSocialService service = new MetaSocialService(repository, chiffrement, builder.build(),
                "1234567890", "secret-de-test", "v27.0",
                "http://localhost:8081/api/admin/meta/callback",
                "http://localhost:5173/admin/parametres");

        serveur.expect(requestTo(containsString("/v27.0/1234/photos")))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer page-token-test"))
                .andExpect(content().string(containsString("caption=Annonce")))
                .andRespond(withSuccess("{\"id\":\"facebook-post-1\"}", MediaType.APPLICATION_JSON));
        serveur.expect(requestTo(containsString("/v27.0/5678/media")))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer page-token-test"))
                .andExpect(content().string(containsString("image_url=https%3A%2F%2Fcdn.example.com%2Fauto.jpg")))
                .andRespond(withSuccess("{\"id\":\"instagram-container-1\"}", MediaType.APPLICATION_JSON));
        serveur.expect(requestTo(containsString("/v27.0/5678/media_publish")))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer page-token-test"))
                .andExpect(content().string(containsString("creation_id=instagram-container-1")))
                .andRespond(withSuccess("{\"id\":\"instagram-post-1\"}", MediaType.APPLICATION_JSON));

        MetaSocialService.ResultatPublication resultat = service.publier(new MetaSocialService.DemandePublication(
                "Annonce AutoPrime", "https://cdn.example.com/auto.jpg", "", true, true));

        assertThat(resultat.facebook().succes()).isTrue();
        assertThat(resultat.facebook().id()).isEqualTo("facebook-post-1");
        assertThat(resultat.instagram().succes()).isTrue();
        assertThat(resultat.instagram().id()).isEqualTo("instagram-post-1");
        serveur.verify();
    }

    private MetaSocialService service() {
        return new MetaSocialService(repository, chiffrement, RestClient.builder().build(),
                "1234567890", "secret-de-test", "v27.0",
                "http://localhost:8081/api/admin/meta/callback",
                "http://localhost:5173/admin/parametres");
    }
}
