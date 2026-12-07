package com.autoprime.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Sinistre signalé par un client — miroir du type TS {@code Sinistre}. */
public class SinistreDTO {

    private Long id;

    @NotBlank(message = "Le nom du client est obligatoire")
    private String client;

    @NotBlank(message = "Le téléphone est obligatoire")
    private String telephone;

    @NotBlank(message = "Le véhicule est obligatoire")
    private String vehicule;

    private String immatriculation;

    @NotBlank(message = "La date de l'incident est obligatoire")
    private String dateIncident;

    @NotBlank(message = "La description du problème est obligatoire")
    private String description;

    /** "mineure" ou "majeure". */
    private String gravite;

    private List<JustificatifDTO> justificatifs = new ArrayList<>();

    /** "recue", "en_examen", "acceptee", "refusee" */
    private String statut;

    /** Réponse donnée au client. */
    private String decision;

    private LocalDateTime createdAt;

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
