package com.autoprime.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Pièce jointe d'une demande — miroir du type TS {@code Justificatif}
 * (autoprime-web/src/types/demandes.ts).
 *
 * Le fichier n'est pas encore uploadé sur le serveur (étape 11 de la roadmap) :
 * on conserve son nom, sa taille et, pour les images légères, un aperçu en
 * data URL afin que l'admin voie la pièce depuis n'importe quel poste.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class JustificatifDTO {

    /** "permis", "identite", "photo_vehicule", "constat", "facture", "autre" */
    private String type;

    /** Libellé affiché (ex: "Permis de conduire"). */
    private String libelle;

    /** Nom du fichier joint (si le client a ajouté un fichier). */
    private String nomFichier;

    /** Lien externe fourni par le client (Drive, WhatsApp…). */
    private String lien;

    /** Aperçu local (data URL) pour les images, si la taille le permet. */
    private String apercu;

    /** Taille du fichier en octets. */
    private Long taille;

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getLibelle() { return libelle; }
    public void setLibelle(String libelle) { this.libelle = libelle; }

    public String getNomFichier() { return nomFichier; }
    public void setNomFichier(String nomFichier) { this.nomFichier = nomFichier; }

    public String getLien() { return lien; }
    public void setLien(String lien) { this.lien = lien; }

    public String getApercu() { return apercu; }
    public void setApercu(String apercu) { this.apercu = apercu; }

    public Long getTaille() { return taille; }
    public void setTaille(Long taille) { this.taille = taille; }
}
