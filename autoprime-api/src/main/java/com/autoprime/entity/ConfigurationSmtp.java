package com.autoprime.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "configuration_smtp")
public class ConfigurationSmtp {

    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private boolean active;

    @Column(nullable = false, length = 255)
    private String hote;

    @Column(nullable = false)
    private int port;

    @Column(nullable = false, length = 255)
    private String utilisateur;

    @Column(nullable = false, length = 255)
    private String expediteur;

    @Column(nullable = false, length = 255)
    private String destinataire;

    @Column(nullable = false)
    private boolean authentification;

    @Column(nullable = false)
    private boolean startTls;

    @Column(length = 4096)
    private String motDePasseChiffre;

    public ConfigurationSmtp() {
    }

    public Long getId() { return id; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getHote() { return hote; }
    public void setHote(String hote) { this.hote = hote; }
    public int getPort() { return port; }
    public void setPort(int port) { this.port = port; }
    public String getUtilisateur() { return utilisateur; }
    public void setUtilisateur(String utilisateur) { this.utilisateur = utilisateur; }
    public String getExpediteur() { return expediteur; }
    public void setExpediteur(String expediteur) { this.expediteur = expediteur; }
    public String getDestinataire() { return destinataire; }
    public void setDestinataire(String destinataire) { this.destinataire = destinataire; }
    public boolean isAuthentification() { return authentification; }
    public void setAuthentification(boolean authentification) { this.authentification = authentification; }
    public boolean isStartTls() { return startTls; }
    public void setStartTls(boolean startTls) { this.startTls = startTls; }
    public String getMotDePasseChiffre() { return motDePasseChiffre; }
    public void setMotDePasseChiffre(String motDePasseChiffre) { this.motDePasseChiffre = motDePasseChiffre; }
}
