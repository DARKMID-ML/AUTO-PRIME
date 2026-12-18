package com.autoprime.config;

import com.autoprime.entity.Avis;
import com.autoprime.entity.Compte;
import com.autoprime.entity.Contact;
import com.autoprime.entity.DemandeEssai;
import com.autoprime.entity.DemandeLocation;
import com.autoprime.entity.DevisTransit;
import com.autoprime.entity.ParametreSite;
import com.autoprime.entity.Sinistre;
import com.autoprime.entity.Vehicule;
import com.autoprime.repository.AvisRepository;
import com.autoprime.repository.CompteRepository;
import com.autoprime.repository.ContactRepository;
import com.autoprime.repository.DemandeEssaiRepository;
import com.autoprime.repository.DemandeLocationRepository;
import com.autoprime.repository.DevisTransitRepository;
import com.autoprime.repository.ParametreSiteRepository;
import com.autoprime.repository.SinistreRepository;
import com.autoprime.repository.VehiculeRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Profile;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DemoDataSeederTest {

    private final VehiculeRepository vehiculeRepository = mock(VehiculeRepository.class);
    private final CompteRepository compteRepository = mock(CompteRepository.class);
    private final AvisRepository avisRepository = mock(AvisRepository.class);
    private final ContactRepository contactRepository = mock(ContactRepository.class);
    private final DemandeEssaiRepository demandeEssaiRepository = mock(DemandeEssaiRepository.class);
    private final DemandeLocationRepository demandeLocationRepository = mock(DemandeLocationRepository.class);
    private final DevisTransitRepository devisTransitRepository = mock(DevisTransitRepository.class);
    private final SinistreRepository sinistreRepository = mock(SinistreRepository.class);
    private final ParametreSiteRepository parametreSiteRepository = mock(ParametreSiteRepository.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    private DemoDataSeeder seeder;

    @BeforeEach
    void setUp() {
        seeder = new DemoDataSeeder(vehiculeRepository, compteRepository, avisRepository, contactRepository,
                demandeEssaiRepository, demandeLocationRepository, devisTransitRepository,
                sinistreRepository, parametreSiteRepository, objectMapper);
        when(vehiculeRepository.count()).thenReturn(0L);
        when(avisRepository.count()).thenReturn(0L);
        when(contactRepository.count()).thenReturn(0L);
        when(demandeEssaiRepository.count()).thenReturn(0L);
        when(demandeLocationRepository.count()).thenReturn(0L);
        when(devisTransitRepository.count()).thenReturn(0L);
        when(sinistreRepository.count()).thenReturn(0L);
        when(parametreSiteRepository.existsById(anyString())).thenReturn(false);
    }

    @Test
    void chargeDesDonneesCompletesEtLesCoordonneesAbcMotors() throws Exception {
        seeder.run();

        verify(vehiculeRepository).saveAll(argThat((Iterable<Vehicule> values) -> count(values) == 11
                && first(values).getLocalisation().equals("Samé, Bamako")
                && first(values).getImage().equals("/images/vehicules/toyota-land-cruiser.jpg")));
        verify(avisRepository).saveAll(argThat((Iterable<Avis> values) -> count(values) == 3));
        verify(contactRepository).saveAll(argThat((Iterable<Contact> values) -> count(values) == 2));
        verify(demandeEssaiRepository).saveAll(argThat((Iterable<DemandeEssai> values) -> count(values) == 2));
        verify(demandeLocationRepository).saveAll(argThat((Iterable<DemandeLocation> values) -> count(values) == 2));
        verify(devisTransitRepository).saveAll(argThat((Iterable<DevisTransit> values) -> count(values) == 2));
        verify(sinistreRepository).saveAll(argThat((Iterable<Sinistre> values) -> count(values) == 2));

        org.mockito.ArgumentCaptor<ParametreSite> parametres = org.mockito.ArgumentCaptor.forClass(ParametreSite.class);
        verify(parametreSiteRepository, org.mockito.Mockito.times(12)).save(parametres.capture());
        JsonNode theme = parametres.getAllValues().stream()
                .filter(parametre -> parametre.getCle().equals("theme"))
                .map(ParametreSite::getValeur)
                .map(this::readTree)
                .findFirst()
                .orElseThrow();
        JsonNode services = parametres.getAllValues().stream()
                .filter(parametre -> parametre.getCle().equals("services"))
                .map(ParametreSite::getValeur)
                .map(this::readTree)
                .findFirst()
                .orElseThrow();
        JsonNode accueil = parametres.getAllValues().stream()
                .filter(parametre -> parametre.getCle().equals("accueil"))
                .map(ParametreSite::getValeur)
                .map(this::readTree)
                .findFirst()
                .orElseThrow();
        JsonNode entreprise = parametres.getAllValues().stream()
                .filter(parametre -> parametre.getCle().equals("entreprise"))
                .map(ParametreSite::getValeur)
                .map(this::readTree)
                .findFirst()
                .orElseThrow();

        assertThat(entreprise.path("nom").asText()).isEqualTo("AbcMotors");
        assertThat(entreprise.path("telephoneMobile").asText()).isEqualTo("+223 72029272");
        assertThat(entreprise.path("whatsapp").asText()).isEqualTo("22372029272");
        assertThat(entreprise.path("adresseRue").asText()).isEqualTo("Samé");
        assertThat(entreprise.path("adresseVille").asText()).isEqualTo("Bamako");
        assertThat(theme.path("siteLayout").asText()).isEqualTo("atelier");
        assertThat(theme.path("navbarStyle").asText()).isEqualTo("atelier");
        assertThat(accueil.path("fondIntegralAtelier").asBoolean()).isTrue();
        assertThat(accueil.path("galerieAtelier")).hasSize(3);
        assertThat(accueil.path("galerieAtelier").get(0).path("source").asText())
                .isEqualTo("/images/vehicules/toyota-land-cruiser.jpg");
        assertThat(services.isArray()).isTrue();
        assertThat(services.size()).isEqualTo(6);
        assertThat(servicePageActive(services, "Entretien et révision")).isTrue();
        assertThat(servicePageActive(services, "Expertise automobile")).isFalse();
        assertThat(servicePageActive(services, "Vente de véhicules")).isFalse();
    }

    @Test
    void neRemplaceAucuneTableDejaRemplie() throws Exception {
        when(vehiculeRepository.count()).thenReturn(1L);
        when(avisRepository.count()).thenReturn(1L);
        when(contactRepository.count()).thenReturn(1L);
        when(demandeEssaiRepository.count()).thenReturn(1L);
        when(demandeLocationRepository.count()).thenReturn(1L);
        when(devisTransitRepository.count()).thenReturn(1L);
        when(sinistreRepository.count()).thenReturn(1L);
        when(parametreSiteRepository.existsById(anyString())).thenReturn(true);

        seeder.run();

        verify(vehiculeRepository, never()).saveAll(any());
        verify(avisRepository, never()).saveAll(any());
        verify(contactRepository, never()).saveAll(any());
        verify(demandeEssaiRepository, never()).saveAll(any());
        verify(demandeLocationRepository, never()).saveAll(any());
        verify(devisTransitRepository, never()).saveAll(any());
        verify(sinistreRepository, never()).saveAll(any());
        verify(parametreSiteRepository, never()).save(any(ParametreSite.class));
    }

    @Test
    void migreAncienCompteAdminDemoVersDevEnConservantSonMotDePasse() throws Exception {
        Compte compte = new Compte();
        compte.setIdentifiant("demo");
        compte.setMotDePasseHash("empreinte-existante");
        compte.setRole("admin");
        when(compteRepository.findByIdentifiant("demo")).thenReturn(Optional.of(compte));

        seeder.run();

        assertThat(compte.getIdentifiant()).isEqualTo("dev");
        assertThat(compte.getMotDePasseHash()).isEqualTo("empreinte-existante");
        verify(compteRepository).save(compte);
    }

    @Test
    void desactiveLaPageExpertiseDansLesParametresDemoExistants() throws Exception {
        ParametreSite services = new ParametreSite("services", "[{\"id\":5,\"titre\":\"Expertise automobile\",\"creerPage\":true},{\"id\":4,\"titre\":\"Entretien et révision\",\"creerPage\":true}]");
        when(parametreSiteRepository.existsById("services")).thenReturn(true);
        when(parametreSiteRepository.findById("services")).thenReturn(Optional.of(services));

        seeder.run();

        JsonNode resultat = readTree(services.getValeur());
        assertThat(servicePageActive(resultat, "Expertise automobile")).isFalse();
        assertThat(servicePageActive(resultat, "Entretien et révision")).isTrue();
        verify(parametreSiteRepository).save(services);
        verify(parametreSiteRepository).save(argThat(parametre ->
                parametre.getCle().equals("demo-migration-pages-services-v1")));
    }

    @Test
    void seederEstLimiteAuProfilDemo() {
        Profile profile = DemoDataSeeder.class.getAnnotation(Profile.class);

        assertThat(profile).isNotNull();
        assertThat(profile.value()).containsExactly("demo");
    }

    private static int count(Iterable<?> values) {
        int count = 0;
        for (Object ignored : values) count++;
        return count;
    }

    private static <T> T first(Iterable<T> values) {
        return values.iterator().next();
    }

    private JsonNode readTree(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (Exception exception) {
            throw new IllegalStateException(exception);
        }
    }

    private static boolean servicePageActive(JsonNode services, String titre) {
        for (JsonNode service : services) {
            if (service.path("titre").asText().equals(titre)) {
                return service.path("creerPage").asBoolean();
            }
        }
        throw new AssertionError("Service de démonstration introuvable : " + titre);
    }
}