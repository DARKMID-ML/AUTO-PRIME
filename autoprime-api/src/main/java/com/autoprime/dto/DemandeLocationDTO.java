package com.autoprime.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Demande de location — miroir du type TS {@code DemandeLocation}. */
public class DemandeLocationDTO {

    private Long id;

    @NotBlank(message = "Le nom du client est obligatoire")
    private String client;

    @NotBlank(message = "Le téléphone est obligatoire")
    private String telephone;

    private String email;

    @NotBlank(message = "Le véhicule est obligatoire")
    private String vehicule;

    @NotBlank(message = "La date de début est obligatoire")
    private String dateDebut;

    @NotBlank(message = "La date de fin est obligatoire")
    private String dateFin;

    private Integer jours;

    private String message;

    private List<JustificatifDTO> justificatifs = new ArrayList<>();

    /** "en_attente", "validee", "refusee" */
    private String statut;

    private String motifRefus;

    private LocalDateTime createdAt;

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
