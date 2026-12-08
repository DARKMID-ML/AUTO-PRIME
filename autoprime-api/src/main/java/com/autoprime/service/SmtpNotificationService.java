package com.autoprime.service;

import com.autoprime.dto.ContactDTO;
import jakarta.mail.internet.InternetAddress;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.stereotype.Service;

import java.util.Properties;

@Service
public class SmtpNotificationService {

    private static final Logger LOGGER = LoggerFactory.getLogger(SmtpNotificationService.class);

    private final SmtpConfigurationService configurationService;

    public SmtpNotificationService(SmtpConfigurationService configurationService) {
        this.configurationService = configurationService;
    }

    public void notifierNouveauMessage(ContactDTO contact) {
        try {
            SmtpConfigurationService.ParametresActifs configuration = configurationService.obtenirParametresActifs();
            if (!configuration.active()) return;

            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(configuration.expediteur());
            message.setTo(configuration.destinataire());
            message.setReplyTo(contact.getEmail());
            message.setSubject("Nouveau message reçu sur AutoPrime");
            message.setText("Un nouveau message a été reçu depuis le formulaire du site.\n\n"
                    + "Nom : " + contact.getNom() + "\n"
                    + "E-mail : " + contact.getEmail() + "\n"
                    + "Téléphone : " + (contact.getTelephone() == null ? "—" : contact.getTelephone()) + "\n"
                    + "Sujet : " + (contact.getSujet() == null ? "—" : contact.getSujet()) + "\n\n"
                    + contact.getMessage());
            creerExpediteur(configuration).send(message);
        } catch (MailException | IllegalArgumentException | IllegalStateException exception) {
            LOGGER.warn("Notification SMTP du nouveau message impossible ({}).", exception.getClass().getSimpleName());
        }
    }

    public void envoyerTest(String destinataire) {
        if (destinataire == null || !destinataire.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Saisissez une adresse e-mail de test valide.");
        }

        SmtpConfigurationService.ParametresActifs configuration = configurationService.obtenirParametresActifs();
        validerConfiguration(configuration);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(configuration.expediteur());
        message.setTo(destinataire.trim());
        message.setSubject("Test de configuration SMTP — AutoPrime");
        message.setText("Ce message confirme que la configuration SMTP d'AutoPrime fonctionne.");
        creerExpediteur(configuration).send(message);
    }

    private JavaMailSenderImpl creerExpediteur(SmtpConfigurationService.ParametresActifs configuration) {
        validerConfiguration(configuration);
        JavaMailSenderImpl expediteur = new JavaMailSenderImpl();
        expediteur.setHost(configuration.hote());
        expediteur.setPort(configuration.port());
        expediteur.setUsername(configuration.utilisateur());
        expediteur.setPassword(configuration.motDePasse());
        expediteur.setDefaultEncoding("UTF-8");

        Properties proprietes = expediteur.getJavaMailProperties();
        proprietes.put("mail.smtp.auth", Boolean.toString(configuration.authentification()));
        proprietes.put("mail.smtp.starttls.enable", Boolean.toString(configuration.startTls()));
        proprietes.put("mail.smtp.starttls.required", Boolean.toString(configuration.startTls()));
        proprietes.put("mail.smtp.connectiontimeout", "10000");
        proprietes.put("mail.smtp.timeout", "10000");
        proprietes.put("mail.smtp.writetimeout", "10000");
        return expediteur;
    }

    private static void validerConfiguration(SmtpConfigurationService.ParametresActifs configuration) {
        try {
            new InternetAddress(configuration.expediteur(), true).validate();
        } catch (Exception exception) {
            throw new IllegalArgumentException("L'adresse d'expédition SMTP n'est pas valide.");
        }
        if (configuration.hote() == null || configuration.hote().isBlank()) {
            throw new IllegalArgumentException("Renseignez le serveur SMTP avant l'envoi.");
        }
        if (configuration.authentification()
                && (configuration.utilisateur() == null || configuration.utilisateur().isBlank()
                || configuration.motDePasse() == null || configuration.motDePasse().isBlank())) {
            throw new IllegalArgumentException("Renseignez l'identifiant et le mot de passe SMTP avant l'envoi.");
        }
    }
}
