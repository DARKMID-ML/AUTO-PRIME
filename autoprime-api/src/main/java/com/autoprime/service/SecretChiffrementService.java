package com.autoprime.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class SecretChiffrementService {

    private static final int NONCE_TAILLE = 12;
    private static final int CLE_MIN_CARACTERES = 32;

    private final SecureRandom aleatoire = new SecureRandom();
    private final String cleChiffrement;

    public SecretChiffrementService(@Value("${app.smtp.encryption-key:}") String cleChiffrement) {
        this.cleChiffrement = cleChiffrement;
    }

    public String chiffrer(String valeur) {
        try {
            byte[] nonce = new byte[NONCE_TAILLE];
            aleatoire.nextBytes(nonce);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, cleSecrete(), new GCMParameterSpec(128, nonce));
            byte[] chiffre = cipher.doFinal(valeur.getBytes(StandardCharsets.UTF_8));
            byte[] resultat = new byte[nonce.length + chiffre.length];
            System.arraycopy(nonce, 0, resultat, 0, nonce.length);
            System.arraycopy(chiffre, 0, resultat, nonce.length, chiffre.length);
            return Base64.getEncoder().encodeToString(resultat);
        } catch (Exception exception) {
            throw new IllegalStateException("Impossible de chiffrer le secret de configuration.", exception);
        }
    }

    public String dechiffrer(String valeur) {
        try {
            verifierCleChiffrement();
            byte[] chiffre = Base64.getDecoder().decode(valeur);
            if (chiffre.length <= NONCE_TAILLE) throw new IllegalArgumentException("Secret chiffré invalide.");
            byte[] nonce = new byte[NONCE_TAILLE];
            System.arraycopy(chiffre, 0, nonce, 0, nonce.length);
            byte[] contenu = new byte[chiffre.length - nonce.length];
            System.arraycopy(chiffre, nonce.length, contenu, 0, contenu.length);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, cleSecrete(), new GCMParameterSpec(128, nonce));
            return new String(cipher.doFinal(contenu), StandardCharsets.UTF_8);
        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Impossible de lire le secret. Vérifiez SMTP_CONFIG_ENCRYPTION_KEY.", exception);
        }
    }

    public void verifierCleChiffrement() {
        if (cleChiffrement == null || cleChiffrement.trim().length() < CLE_MIN_CARACTERES) {
            throw new IllegalArgumentException(
                    "Définissez SMTP_CONFIG_ENCRYPTION_KEY avec au moins 32 caractères avant d'enregistrer un secret.");
        }
    }

    private SecretKeySpec cleSecrete() throws Exception {
        verifierCleChiffrement();
        byte[] empreinte = MessageDigest.getInstance("SHA-256")
                .digest(cleChiffrement.getBytes(StandardCharsets.UTF_8));
        return new SecretKeySpec(empreinte, "AES");
    }
}
