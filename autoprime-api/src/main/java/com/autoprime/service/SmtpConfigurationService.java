package com.autoprime.service;

import com.autoprime.entity.ConfigurationSmtp;
import com.autoprime.repository.ConfigurationSmtpRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
public class SmtpConfigurationService {

    private static final Pattern COURRIEL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern HOTE = Pattern.compile("^[A-Za-z0-9][A-Za-z0-9.-]{0,252}$");
    private final ConfigurationSmtpRepository repository;
    private final SecretChiffrementService chiffrement;
    private final boolean actifParDefaut;
    private final String hoteParDefaut;
    private final int portParDefaut;
    private final String utilisateurParDefaut;
    private final String motDePasseParDefaut;
    private final String expediteurParDefaut;
    private final String destinataireParDefaut;
    private final boolean authentificationParDefaut;
    private final boolean startTlsParDefaut;

    public SmtpConfigurationService(
            ConfigurationSmtpRepository repository,
            SecretChiffrementService chiffrement,
            @Value("${app.smtp.enabled:false}") boolean actifParDefaut,
            @Value("${app.smtp.host:smtp.example.invalid}") String hoteParDefaut,
            @Value("${app.smtp.port:587}") int portParDefaut,
            @Value("${app.smtp.username:demo@example.invalid}") String utilisateurParDefaut,
            @Value("${app.smtp.password:}") String motDePasseParDefaut,
            @Value("${app.smtp.sender:no-reply@example.invalid}") String expediteurParDefaut,
            @Value("${app.smtp.recipient:contact@example.invalid}") String destinataireParDefaut,
            @Value("${app.smtp.authentication:true}") boolean authentificationParDefaut,
            @Value("${app.smtp.starttls:true}") boolean startTlsParDefaut) {
        this.repository = repository;
        this.chiffrement = chiffrement;
        this.actifParDefaut = actifParDefaut;
        this.hoteParDefaut = hoteParDefaut;
        this.portParDefaut = portParDefaut;
        this.utilisateurParDefaut = utilisateurParDefaut;
        this.motDePasseParDefaut = motDePasseParDefaut;
        this.expediteurParDefaut = expediteurParDefaut;
        this.destinataireParDefaut = destinataireParDefaut;
        this.authentificationParDefaut = authentificationParDefaut;
        this.startTlsParDefaut = startTlsParDefaut;
    }

    public Reponse lire() {
        return reponse(configuration());
    }

    public Reponse enregistrer(Demande demande) {
        if (demande == null) throw new IllegalArgumentException("Configuration SMTP manquante.");
        valider(demande);

        ConfigurationSmtp configuration = repository.findById(1L).orElseGet(this::configurationParDefaut);
        configuration.setActive(demande.active());
        configuration.setHote(demande.hote().trim());
        configuration.setPort(demande.port());
        configuration.setUtilisateur(demande.utilisateur().trim());
        configuration.setExpediteur(demande.expediteur().trim());
        configuration.setDestinataire(demande.destinataire().trim());
        configuration.setAuthentification(demande.authentification());
        configuration.setStartTls(demande.startTls());

        if (demande.supprimerMotDePasse()) {
            configuration.setMotDePasseChiffre(null);
        } else if (demande.motDePasse() != null && !demande.motDePasse().isBlank()) {
            configuration.setMotDePasseChiffre(chiffrement.chiffrer(demande.motDePasse()));
        }

        repository.save(configuration);
        return lire();
    }

    public ParametresActifs obtenirParametresActifs() {
        ConfigurationSmtp configuration = configuration();
        String motDePasse = configuration.getMotDePasseChiffre() == null
                || configuration.getMotDePasseChiffre().isBlank()
                ? motDePasseParDefaut
                : chiffrement.dechiffrer(configuration.getMotDePasseChiffre());
        return new ParametresActifs(
                configuration.isActive(), configuration.getHote(), configuration.getPort(),
                configuration.getUtilisateur(), configuration.getExpediteur(), configuration.getDestinataire(),
                configuration.isAuthentification(), configuration.isStartTls(), motDePasse);
    }

    private ConfigurationSmtp configuration() {
        return repository.findById(1L).orElseGet(this::configurationParDefaut);
    }

    private ConfigurationSmtp configurationParDefaut() {
        ConfigurationSmtp configuration = new ConfigurationSmtp();
        configuration.setActive(actifParDefaut);
        configuration.setHote(hoteParDefaut);
        configuration.setPort(portParDefaut);
        configuration.setUtilisateur(utilisateurParDefaut);
        configuration.setExpediteur(expediteurParDefaut);
        configuration.setDestinataire(destinataireParDefaut);
        configuration.setAuthentification(authentificationParDefaut);
        configuration.setStartTls(startTlsParDefaut);
        return configuration;
    }

    private Reponse reponse(ConfigurationSmtp configuration) {
        boolean motDePasseConfigure = (configuration.getMotDePasseChiffre() != null
                && !configuration.getMotDePasseChiffre().isBlank())
                || (motDePasseParDefaut != null && !motDePasseParDefaut.isBlank());
        return new Reponse(configuration.isActive(), configuration.getHote(), configuration.getPort(),
                configuration.getUtilisateur(), configuration.getExpediteur(), configuration.getDestinataire(),
                configuration.isAuthentification(), configuration.isStartTls(), motDePasseConfigure);
    }

    private void valider(Demande demande) {
        if (demande.hote() == null || !HOTE.matcher(demande.hote().trim()).matches()) {
            throw new IllegalArgumentException("Le serveur SMTP doit être un nom d'hôte valide.");
        }
        if (demande.port() < 1 || demande.port() > 65535) {
            throw new IllegalArgumentException("Le port SMTP doit être compris entre 1 et 65535.");
        }
        if (!courrielValide(demande.expediteur()) || !courrielValide(demande.destinataire())) {
            throw new IllegalArgumentException("L'expéditeur et le destinataire doivent être des adresses e-mail valides.");
        }
        if (demande.authentification() && (demande.utilisateur() == null || demande.utilisateur().isBlank())) {
            throw new IllegalArgumentException("Le nom d'utilisateur SMTP est requis avec l'authentification.");
        }
        if (demande.motDePasse() != null && demande.motDePasse().length() > 500) {
            throw new IllegalArgumentException("Le mot de passe SMTP est trop long.");
        }
        if (demande.motDePasse() != null && !demande.motDePasse().isBlank()) {
            chiffrement.verifierCleChiffrement();
        }
    }

    private static boolean courrielValide(String valeur) {
        return valeur != null && COURRIEL.matcher(valeur.trim()).matches();
    }

    public record Demande(boolean active, String hote, int port, String utilisateur,
                          String expediteur, String destinataire, boolean authentification,
                          boolean startTls, String motDePasse, boolean supprimerMotDePasse) {
    }

    public record Reponse(boolean active, String hote, int port, String utilisateur,
                          String expediteur, String destinataire, boolean authentification,
                          boolean startTls, boolean motDePasseConfigure) {
    }

    public record ParametresActifs(boolean active, String hote, int port, String utilisateur,
                                   String expediteur, String destinataire, boolean authentification,
                                   boolean startTls, String motDePasse) {
    }
}
