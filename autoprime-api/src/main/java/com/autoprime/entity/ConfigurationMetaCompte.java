package com.autoprime.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "configuration_meta_compte")
public class ConfigurationMetaCompte {

    @Id
    @Column(name = "id_page", length = 64)
    private String idPage;

    @Column(nullable = false, length = 255)
    private String nomPage;

    @Column(length = 64)
    private String idInstagram;

    @Column(length = 255)
    private String nomInstagram;

    @Column(nullable = false, length = 8192)
    private String jetonPageChiffre;

    @Column(nullable = false)
    private boolean selectionne;

    public ConfigurationMetaCompte() {
    }

    public ConfigurationMetaCompte(String idPage, String nomPage, String idInstagram,
                                   String nomInstagram, String jetonPageChiffre, boolean selectionne) {
        this.idPage = idPage;
        this.nomPage = nomPage;
        this.idInstagram = idInstagram;
        this.nomInstagram = nomInstagram;
        this.jetonPageChiffre = jetonPageChiffre;
        this.selectionne = selectionne;
    }

    public String getIdPage() { return idPage; }
    public String getNomPage() { return nomPage; }
    public String getIdInstagram() { return idInstagram; }
    public String getNomInstagram() { return nomInstagram; }
    public String getJetonPageChiffre() { return jetonPageChiffre; }
    public boolean isSelectionne() { return selectionne; }
    public void setSelectionne(boolean selectionne) { this.selectionne = selectionne; }
}
