package com.autoprime.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "configuration_whatsapp")
public class ConfigurationWhatsApp {

    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private boolean active;

    @Column(nullable = false, length = 64)
    private String identifiantNumero;

    @Column(nullable = false, length = 16)
    private String destinataire;

    @Column(nullable = false, length = 512)
    private String modele;

    @Column(nullable = false, length = 16)
    private String langue;

    @Column(length = 8192)
    private String jetonChiffre;

    public ConfigurationWhatsApp() {
    }

    public Long getId() { return id; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getIdentifiantNumero() { return identifiantNumero; }
    public void setIdentifiantNumero(String identifiantNumero) { this.identifiantNumero = identifiantNumero; }
    public String getDestinataire() { return destinataire; }
    public void setDestinataire(String destinataire) { this.destinataire = destinataire; }
    public String getModele() { return modele; }
    public void setModele(String modele) { this.modele = modele; }
    public String getLangue() { return langue; }
    public void setLangue(String langue) { this.langue = langue; }
    public String getJetonChiffre() { return jetonChiffre; }
    public void setJetonChiffre(String jetonChiffre) { this.jetonChiffre = jetonChiffre; }
}
