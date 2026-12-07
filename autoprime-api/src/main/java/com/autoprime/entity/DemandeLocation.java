package com.autoprime.entity;

import com.autoprime.config.JustificatifsConverter;
import com.autoprime.dto.JustificatifDTO;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Table "demandes_location" — demandes envoyées depuis la fiche d'un véhicule
 * de location (DemandeModal côté front).
 */
@Entity
@Table(name = "demandes_location")
public class DemandeLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String client;

    @Column(nullable = false)
    private String telephone;

    private String email;

    /** "Marque Modèle" du véhicule demandé. */
    @Column(nullable = false)
    private String vehicule;

    /** Dates au format ISO "AAAA-MM-JJ", telles que saisies par le client. */
    @Column(nullable = false)
    private String dateDebut;

    @Column(nullable = false)
    private String dateFin;

    private Integer jours;

    @Column(length = 2000)
    private String message;

    @Convert(converter = JustificatifsConverter.class)
    @Column(length = 4000000)
    private List<JustificatifDTO> justificatifs = new ArrayList<>();

    /** "en_attente", "validee", "refusee" */
    @Column(nullable = false)
    private String statut = "en_attente";

    /** Raison du refus, renseignée par l'admin. */
    @Column(length = 2000)
    private String motifRefus;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (statut == null || statut.isBlank()) {
            statut = "en_attente";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getClient() { return client; }
    public void setClient(String client) { this.client = client; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getVehicule() { return vehicule; }
    public void setVehicule(String vehicule) { this.vehicule = vehicule; }

    public String getDateDebut() { return dateDebut; }
    public void setDateDebut(String dateDebut) { this.dateDebut = dateDebut; }

    public String getDateFin() { return dateFin; }
    public void setDateFin(String dateFin) { this.dateFin = dateFin; }

    public Integer getJours() { return jours; }
    public void setJours(Integer jours) { this.jours = jours; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public List<JustificatifDTO> getJustificatifs() { return justificatifs; }
    public void setJustificatifs(List<JustificatifDTO> justificatifs) { this.justificatifs = justificatifs; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getMotifRefus() { return motifRefus; }
    public void setMotifRefus(String motifRefus) { this.motifRefus = motifRefus; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
