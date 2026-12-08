package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Map;
import java.util.UUID;

/** Téléversement des médias du site. La lecture est servie par WebConfig. */
@RestController
@RequestMapping("/api/site/medias")
public class SiteMediaController {

    private static final long LIMITE_IMAGE = 15L * 1024 * 1024;
    private static final long LIMITE_VIDEO = 50L * 1024 * 1024;

    @Value("${app.media.storage-path:uploads}")
    private String storagePath;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> televerser(@RequestParam("file") MultipartFile fichier,
                                        HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("erreur", "Accès réservé à l'administration."));
        }
        if (fichier.isEmpty()) {
            return erreur("Choisissez un fichier non vide.");
        }

        try (InputStream entree = fichier.getInputStream()) {
            TypeFichier type = detecterType(entree.readNBytes(12));
            if (type == null) {
                return erreur("Format non pris en charge. Utilisez JPEG, PNG, GIF, WebP, MP4 ou WebM.");
            }
            long limite = type.video ? LIMITE_VIDEO : LIMITE_IMAGE;
            if (fichier.getSize() > limite) {
                return erreur(type.video
                        ? "La vidéo dépasse la limite de 50 Mo."
                        : "L'image dépasse la limite de 15 Mo.");
            }

            Path dossier = Path.of(storagePath).toAbsolutePath().normalize();
            Files.createDirectories(dossier);
            String nom = UUID.randomUUID() + "." + type.extension;
            Path destination = dossier.resolve(nom).normalize();
            if (!destination.getParent().equals(dossier)) {
                return ResponseEntity.internalServerError().build();
            }
            try (InputStream contenu = fichier.getInputStream();
                 OutputStream sortie = Files.newOutputStream(destination, StandardOpenOption.CREATE_NEW)) {
                contenu.transferTo(sortie);
            }

            return ResponseEntity.ok(new MediaTeleverse(
                    "/api/site/medias/" + nom,
                    type.video ? "video" : "image"));
        } catch (IOException | RuntimeException exception) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("erreur", "Le fichier n'a pas pu être enregistré."));
        }
    }

    private ResponseEntity<Map<String, String>> erreur(String message) {
        return ResponseEntity.badRequest().body(Map.of("erreur", message));
    }

    private TypeFichier detecterType(byte[] signature) {
        if (commencePar(signature, 0xFF, 0xD8, 0xFF)) return new TypeFichier("jpg", false);
        if (commencePar(signature, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) return new TypeFichier("png", false);
        if (commencePar(signature, 'G', 'I', 'F', '8', '7', 'a')
                || commencePar(signature, 'G', 'I', 'F', '8', '9', 'a')) return new TypeFichier("gif", false);
        if (commencePar(signature, 'R', 'I', 'F', 'F') && contient(signature, 8, 'W', 'E', 'B', 'P')) {
            return new TypeFichier("webp", false);
        }
        if (commencePar(signature, 0x1A, 0x45, 0xDF, 0xA3)) return new TypeFichier("webm", true);
        if (signature.length >= 12 && contient(signature, 4, 'f', 't', 'y', 'p')) {
            return new TypeFichier("mp4", true);
        }
        return null;
    }

    private boolean commencePar(byte[] contenu, int... octets) {
        if (contenu.length < octets.length) return false;
        for (int i = 0; i < octets.length; i++) {
            if ((contenu[i] & 0xFF) != octets[i]) return false;
        }
        return true;
    }

    private boolean contient(byte[] contenu, int debut, int... octets) {
        if (contenu.length < debut + octets.length) return false;
        for (int i = 0; i < octets.length; i++) {
            if ((contenu[debut + i] & 0xFF) != octets[i]) return false;
        }
        return true;
    }

    private record TypeFichier(String extension, boolean video) { }

    private record MediaTeleverse(String source, String type) { }
}
