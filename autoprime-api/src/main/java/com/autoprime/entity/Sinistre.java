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
 * Table "sinistres" — problème signalé par un client sur un véhicule loué
 * (SinistreModal côté front).
 */
@Entity
@Table(name = "sinistres")
public class Sinistre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String client;

    @Column(nullable = false)
    private String telephone;

    /** "Marque Modèle" du véhicule concerné. */
    @Column(nullable = false)
    private String vehicule;

    private String immatriculation;

    /** Date du problème, au format ISO "AAAA-MM-JJ". */
    @Column(nullable = false)
    private String dateIncident;

    @Column(nullable = false, length = 2000)
    private String description;

    /** "mineure" ou "majeure". */
    private String gravite;

    @Convert(converter = JustificatifsConverter.class)
    @Column(length = 4000000)
    private List<JustificatifDTO> justificatifs = new ArrayList<>();

    /** "recue", "en_examen", "acceptee", "refusee" */
    @Column(nullable = false)
    private String statut = "recue";

    /** Réponse donnée au client par l'admin. */
    @Column(length = 2000)
    private String decision;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (statut == null || statut.isBlank()) {
            statut = "recue";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getClient() { return client; }
    public void setClient(String client) { this.client = client; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getVehicule() { return vehicule; }
    public void setVehicule(String vehicule) { this.vehicule = vehicule; }

    public String getImmatriculation() { return immatriculation; }
    public void setImmatriculation(String immatriculation) { this.immatriculation = immatriculation; }

    public String getDateIncident() { return dateIncident; }
    public void setDateIncident(String dateIncident) { this.dateIncident = dateIncident; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getGravite() { return gravite; }
    public void setGravite(String gravite) { this.gravite = gravite; }

    public List<JustificatifDTO> getJustificatifs() { return justificatifs; }
    public void setJustificatifs(List<JustificatifDTO> justificatifs) { this.justificatifs = justificatifs; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getDecision() { return decision; }
    public void setDecision(String decision) { this.decision = decision; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
