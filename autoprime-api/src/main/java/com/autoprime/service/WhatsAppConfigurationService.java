package com.autoprime.service;

import com.autoprime.entity.ConfigurationWhatsApp;
import com.autoprime.repository.ConfigurationWhatsAppRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
public class WhatsAppConfigurationService {

    private static final Pattern IDENTIFIANT_NUMERO = Pattern.compile("^[0-9]{1,64}$");
    private static final Pattern DESTINATAIRE = Pattern.compile("^\\+?[1-9][0-9]{7,14}$");
    private static final Pattern MODELE = Pattern.compile("^[a-z0-9_]{1,512}$");
    private static final Pattern LANGUE = Pattern.compile("^[a-z]{2}(?:_[A-Z]{2})?$");

    private final ConfigurationWhatsAppRepository repository;
    private final SecretChiffrementService chiffrement;
    private final boolean actifParDefaut;
    private final String identifiantNumeroParDefaut;
    private final String destinataireParDefaut;
    private final String modeleParDefaut;
    private final String langueParDefaut;
    private final String jetonParDefaut;

    public WhatsAppConfigurationService(
            ConfigurationWhatsAppRepository repository,
            SecretChiffrementService chiffrement,
            @Value("${app.whatsapp.enabled:false}") boolean actifParDefaut,
            @Value("${app.whatsapp.phone-number-id:123456789012345}") String identifiantNumeroParDefaut,
            @Value("${app.whatsapp.recipient:22370000000}") String destinataireParDefaut,
            @Value("${app.whatsapp.template:autoprime_nouveau_contact}") String modeleParDefaut,
            @Value("${app.whatsapp.language:fr}") String langueParDefaut,
            @Value("${app.whatsapp.access-token:}") String jetonParDefaut) {
        this.repository = repository;
        this.chiffrement = chiffrement;
        this.actifParDefaut = actifParDefaut;
        this.identifiantNumeroParDefaut = identifiantNumeroParDefaut;
        this.destinataireParDefaut = destinataireParDefaut;
        this.modeleParDefaut = modeleParDefaut;
        this.langueParDefaut = langueParDefaut;
        this.jetonParDefaut = jetonParDefaut;
    }

    public Reponse lire() {
        ConfigurationWhatsApp configuration = configuration();
        boolean jetonConfigure = (configuration.getJetonChiffre() != null
                && !configuration.getJetonChiffre().isBlank())
                || (jetonParDefaut != null && !jetonParDefaut.isBlank());
        return new Reponse(configuration.isActive(), configuration.getIdentifiantNumero(),
                configuration.getDestinataire(), configuration.getModele(), configuration.getLangue(), jetonConfigure);
    }

    public Reponse enregistrer(Demande demande) {
        if (demande == null) throw new IllegalArgumentException("Configuration WhatsApp manquante.");
        valider(demande);

        ConfigurationWhatsApp configuration = repository.findById(1L).orElseGet(this::configurationParDefaut);
        configuration.setActive(demande.active());
        configuration.setIdentifiantNumero(demande.identifiantNumero().trim());
        configuration.setDestinataire(normaliserNumero(demande.destinataire()));
        configuration.setModele(demande.modele().trim());
        configuration.setLangue(demande.langue().trim());

        if (demande.supprimerJeton()) {
            configuration.setJetonChiffre(null);
        } else if (demande.jetonAcces() != null && !demande.jetonAcces().isBlank()) {
            configuration.setJetonChiffre(chiffrement.chiffrer(demande.jetonAcces()));
        }

        repository.save(configuration);
        return lire();
    }

    public ParametresActifs obtenirParametresActifs() {
        ConfigurationWhatsApp configuration = configuration();
        String jeton = configuration.getJetonChiffre() == null || configuration.getJetonChiffre().isBlank()
                ? jetonParDefaut
                : chiffrement.dechiffrer(configuration.getJetonChiffre());
        return new ParametresActifs(configuration.isActive(), configuration.getIdentifiantNumero(),
                configuration.getDestinataire(), configuration.getModele(), configuration.getLangue(), jeton);
    }

    private ConfigurationWhatsApp configuration() {
        return repository.findById(1L).orElseGet(this::configurationParDefaut);
    }

    private ConfigurationWhatsApp configurationParDefaut() {
        ConfigurationWhatsApp configuration = new ConfigurationWhatsApp();
        configuration.setActive(actifParDefaut);
        configuration.setIdentifiantNumero(identifiantNumeroParDefaut);
        configuration.setDestinataire(normaliserNumero(destinataireParDefaut));
        configuration.setModele(modeleParDefaut);
        configuration.setLangue(langueParDefaut);
        return configuration;
    }

    private void valider(Demande demande) {
        if (demande.identifiantNumero() == null || !IDENTIFIANT_NUMERO.matcher(demande.identifiantNumero().trim()).matches()) {
            throw new IllegalArgumentException("L'identifiant du numéro WhatsApp Meta doit contenir uniquement des chiffres.");
        }
        if (demande.destinataire() == null || !DESTINATAIRE.matcher(demande.destinataire().trim()).matches()) {
            throw new IllegalArgumentException("Le destinataire WhatsApp doit être au format international (E.164).");
        }
        if (demande.modele() == null || !MODELE.matcher(demande.modele().trim()).matches()) {
            throw new IllegalArgumentException("Le nom du modèle WhatsApp doit contenir des lettres minuscules, chiffres ou _.");
        }
        if (demande.langue() == null || !LANGUE.matcher(demande.langue().trim()).matches()) {
            throw new IllegalArgumentException("La langue du modèle doit être un code comme fr ou fr_FR.");
        }
        if (demande.jetonAcces() != null && demande.jetonAcces().length() > 4096) {
            throw new IllegalArgumentException("Le jeton d'accès WhatsApp est trop long.");
        }
        boolean jetonFourni = demande.jetonAcces() != null && !demande.jetonAcces().isBlank();
        boolean jetonDejaConfigure = !demande.supprimerJeton()
                && repository.findById(1L).map(configuration -> configuration.getJetonChiffre() != null
                && !configuration.getJetonChiffre().isBlank()).orElse(false);
        if (jetonFourni) chiffrement.verifierCleChiffrement();
        if (demande.active() && !jetonFourni && !jetonDejaConfigure
                && (jetonParDefaut == null || jetonParDefaut.isBlank())) {
            throw new IllegalArgumentException("Renseignez le jeton d'accès WhatsApp avant d'activer les notifications.");
        }
    }

    private static String normaliserNumero(String numero) {
        return numero == null ? "" : numero.trim().replaceFirst("^\\+", "");
    }

    public record Demande(boolean active, String identifiantNumero, String destinataire, String modele,
                          String langue, String jetonAcces, boolean supprimerJeton) {
    }

    public record Reponse(boolean active, String identifiantNumero, String destinataire, String modele,
                          String langue, boolean jetonConfigure) {
    }

    public record ParametresActifs(boolean active, String identifiantNumero, String destinataire, String modele,
                                   String langue, String jetonAcces) {
    }
}
