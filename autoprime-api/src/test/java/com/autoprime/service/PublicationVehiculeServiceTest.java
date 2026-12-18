package com.autoprime.service;

import com.autoprime.entity.Vehicule;
import com.autoprime.repository.VehiculeRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PublicationVehiculeServiceTest {

    private final VehiculeRepository repository = mock(VehiculeRepository.class);
    private final MetaSocialService meta = mock(MetaSocialService.class);

    @Test
    void publieLaFicheDuVehiculeEtEnregistreLaReferenceFacebook() {
        Vehicule vehicule = vehicule();
        when(repository.findById(17L)).thenReturn(Optional.of(vehicule));
        when(meta.publier(any())).thenReturn(
                new MetaSocialService.CanalPublication(true, true, "post-123", null));
        when(repository.save(any(Vehicule.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PublicationVehiculeService service = new PublicationVehiculeService(
                repository, meta, "https://autoprime.example/", "+223 70000000");
        PublicationVehiculeService.Resultat resultat = service.publier(
                17L, new PublicationVehiculeService.Demande(true, false));

        assertThat(resultat.facebook().succes()).isTrue();
        assertThat(resultat.vehicule().getIdPublicationFacebook()).isEqualTo("post-123");
        assertThat(resultat.vehicule().getPublieFacebookLe()).isNotNull();
        ArgumentCaptor<MetaSocialService.DemandePublication> demande =
                ArgumentCaptor.forClass(MetaSocialService.DemandePublication.class);
        verify(meta).publier(demande.capture());
        assertThat(demande.getValue().message())
                .contains("Toyota Hilux 2024", "55 000 €", "https://autoprime.example/vehicule/17");
        assertThat(demande.getValue().urlImage()).isEqualTo("https://autoprime.example/uploads/hilux.jpg");
        assertThat(demande.getValue().facebook()).isTrue();
    }

    @Test
    void refuseLaPublicationSiLeSiteNestPasAccessibleEnHttps() {
        when(repository.findById(17L)).thenReturn(Optional.of(vehicule()));
        PublicationVehiculeService service = new PublicationVehiculeService(repository, meta, "http://localhost:5173", "");

        assertThatThrownBy(() -> service.publier(
                17L, new PublicationVehiculeService.Demande(true, false)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("SITE_PUBLIC_URL");
    }

    @Test
    void neMarquePasLeVehiculePublieSiFacebookRefuseLePost() {
        Vehicule vehicule = vehicule();
        when(repository.findById(17L)).thenReturn(Optional.of(vehicule));
        when(meta.publier(any())).thenReturn(
                new MetaSocialService.CanalPublication(true, false, null, "Publication refusée."));

        PublicationVehiculeService service = new PublicationVehiculeService(
                repository, meta, "https://autoprime.example", "");
        PublicationVehiculeService.Resultat resultat = service.publier(
                17L, new PublicationVehiculeService.Demande(true, false));

        assertThat(resultat.facebook().succes()).isFalse();
        assertThat(resultat.vehicule().getIdPublicationFacebook()).isNull();
        verify(repository, never()).save(any(Vehicule.class));
    }

    @Test
    void refuseUnVehiculeInexistant() {
        when(repository.findById(17L)).thenReturn(Optional.empty());
        PublicationVehiculeService service = new PublicationVehiculeService(
                repository, meta, "https://autoprime.example", "");

        assertThatThrownBy(() -> service.publier(
                17L, new PublicationVehiculeService.Demande(true, false)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Véhicule introuvable");
    }

    private static Vehicule vehicule() {
        Vehicule vehicule = new Vehicule();
        vehicule.setId(17L);
        vehicule.setMarque("Toyota");
        vehicule.setModel("Hilux");
        vehicule.setAnnee(2024);
        vehicule.setPrix("55 000 €");
        vehicule.setImage("/uploads/hilux.jpg");
        vehicule.setDescription("Bon état, entretien suivi.");
        vehicule.setService("Vente");
        vehicule.setLocalisation("Bamako");
        return vehicule;
    }
}