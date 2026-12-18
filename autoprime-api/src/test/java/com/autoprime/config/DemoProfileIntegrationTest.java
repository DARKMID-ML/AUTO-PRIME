package com.autoprime.config;

import com.autoprime.repository.AvisRepository;
import com.autoprime.repository.ContactRepository;
import com.autoprime.repository.DemandeEssaiRepository;
import com.autoprime.repository.DemandeLocationRepository;
import com.autoprime.repository.DevisTransitRepository;
import com.autoprime.repository.ParametreSiteRepository;
import com.autoprime.repository.SinistreRepository;
import com.autoprime.repository.VehiculeRepository;
import com.autoprime.service.AuthService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:demo-profile;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.media.storage-path=target/demo-profile-test-media",
        "app.auth.dev.identifiant=dev",
        "app.auth.dev.mot-de-passe=test-only-demo-password"
})
@ActiveProfiles({"test", "demo"})
class DemoProfileIntegrationTest {

    @Autowired private VehiculeRepository vehiculeRepository;
    @Autowired private AvisRepository avisRepository;
    @Autowired private ContactRepository contactRepository;
    @Autowired private DemandeEssaiRepository demandeEssaiRepository;
    @Autowired private DemandeLocationRepository demandeLocationRepository;
    @Autowired private DevisTransitRepository devisTransitRepository;
    @Autowired private SinistreRepository sinistreRepository;
    @Autowired private ParametreSiteRepository parametreSiteRepository;
    @Autowired private AuthService authService;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void leProfilDemoInitialiseLaBaseEtLeCompteSansUtiliserLaBaseLocale() throws Exception {
        assertThat(vehiculeRepository.count()).isEqualTo(11);
        assertThat(avisRepository.count()).isEqualTo(3);
        assertThat(contactRepository.count()).isEqualTo(2);
        assertThat(demandeEssaiRepository.count()).isEqualTo(2);
        assertThat(demandeLocationRepository.count()).isEqualTo(2);
        assertThat(devisTransitRepository.count()).isEqualTo(2);
        assertThat(sinistreRepository.count()).isEqualTo(2);

        JsonNode entreprise = objectMapper.readTree(parametreSiteRepository.findById("entreprise").orElseThrow().getValeur());
        JsonNode theme = objectMapper.readTree(parametreSiteRepository.findById("theme").orElseThrow().getValeur());
        JsonNode accueil = objectMapper.readTree(parametreSiteRepository.findById("accueil").orElseThrow().getValeur());
        assertThat(entreprise.path("nom").asText()).isEqualTo("AbcMotors");
        assertThat(entreprise.path("telephoneMobile").asText()).isEqualTo("+223 72029272");
        assertThat(entreprise.path("adresseRue").asText()).isEqualTo("Samé");
        assertThat(entreprise.path("adresseVille").asText()).isEqualTo("Bamako");
        assertThat(theme.path("siteLayout").asText()).isEqualTo("atelier");
        assertThat(theme.path("navbarStyle").asText()).isEqualTo("atelier");
        assertThat(accueil.path("galerieAtelier")).hasSize(3);
        AuthService.Session session = authService.connecter("dev", "test-only-demo-password").orElseThrow();
        assertThat(session.role()).isEqualTo("dev");
    }
}