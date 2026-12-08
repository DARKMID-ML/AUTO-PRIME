package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/** Téléversement et suppression des médias configurables du site. */
@RestController
@RequestMapping({"/api/site/media", "/api/site/medias"})
public class SiteMediaController {

    private static final long LIMITE_IMAGE = 15L * 1024 * 1024;
    private static final long LIMITE_VIDEO = 50L * 1024 * 1024;
    private static final Map<String, FormatMedia> FORMATS = Map.of(
            "jpg", new FormatMedia("image/jpeg", "image", false),
            "jpeg", new FormatMedia("image/jpeg", "image", false),
            "png", new FormatMedia("image/png", "image", false),
            "gif", new FormatMedia("image/gif", "image", false),
            "webp", new FormatMedia("image/webp", "image", false),
            "mp4", new FormatMedia("video/mp4", "video", true),
            "webm", new FormatMedia("video/webm", "video", true));

    private final Path repertoire;

    public SiteMediaController(@Value("${app.media.storage-path:uploads}") String repertoire) {
        this.repertoire = Path.of(repertoire).toAbsolutePath().normalize();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> televerser(
            @RequestPart(value = "fichier", required = false) MultipartFile fichier,
            @RequestPart(value = "file", required = false) MultipartFile fichierHistorique,
            HttpServletRequest request) throws IOException {
        if (!AccesRole.estAdminOuDev(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        MultipartFile media = fichier != null ? fichier : fichierHistorique;
        if (media == null || media.isEmpty()) {
            return erreur(HttpStatus.BAD_REQUEST, "Choisissez un fichier non vide.");
        }

        String nomOriginal = media.getOriginalFilename();
        String extension = extension(nomOriginal);
        FormatMedia format = FORMATS.get(extension);
        if (format == null || !format.mime().equalsIgnoreCase(media.getContentType())) {
            return erreur(HttpStatus.BAD_REQUEST, "Formats acceptés : JPG, PNG, GIF, WebP, MP4 et WebM.");
        }
        if (media.getSize() > (format.video() ? LIMITE_VIDEO : LIMITE_IMAGE)) {
            return erreur(HttpStatus.BAD_REQUEST, format.video()
                    ? "La vidéo dépasse la limite de 50 Mo."
                    : "L'image dépasse la limite de 15 Mo.");
        }
        if (!signatureValide(media, extension)) {
            return erreur(HttpStatus.BAD_REQUEST, "Le contenu du fichier ne correspond pas à son format.");
        }

        String nomStocke = UUID.randomUUID() + "." + extension;
        Files.createDirectories(repertoire);
        Path destination = repertoire.resolve(nomStocke).normalize();
        if (!destination.startsWith(repertoire)) {
            return erreur(HttpStatus.BAD_REQUEST, "Nom de fichier invalide.");
        }
        try (InputStream contenu = media.getInputStream()) {
            Files.copy(contenu, destination);
        }

        return ResponseEntity.ok(Map.of(
                "url", "/api/site/media/" + nomStocke,
                "source", "/api/site/medias/" + nomStocke,
                "type", format.type(),
                "nom", nomLisible(nomOriginal)));
    }

    @GetMapping("/{nom:.+}")
    public ResponseEntity<Resource> lire(@PathVariable String nom) {
        if (!nomAutorise(nom)) {
            return ResponseEntity.notFound().build();
        }
        Path fichier = repertoire.resolve(nom).normalize();
        if (!fichier.startsWith(repertoire) || !Files.isRegularFile(fichier)) {
            return ResponseEntity.notFound().build();
        }
        FormatMedia format = FORMATS.get(extension(nom));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(format.mime()))
                .body(new FileSystemResource(fichier));
    }

    @DeleteMapping("/{nom:.+}")
    public ResponseEntity<Void> supprimer(@PathVariable String nom, HttpServletRequest request) throws IOException {
        if (!AccesRole.estAdminOuDev(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        if (!nomAutorise(nom)) {
            return ResponseEntity.notFound().build();
        }
        Path fichier = repertoire.resolve(nom).normalize();
        if (!fichier.startsWith(repertoire) || !Files.deleteIfExists(fichier)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }

    private static ResponseEntity<Map<String, String>> erreur(HttpStatus statut, String message) {
        return ResponseEntity.status(statut).body(Map.of("erreur", message));
    }

    private static String extension(String nom) {
        if (nom == null) return "";
        int point = nom.lastIndexOf('.');
        return point < 0 ? "" : nom.substring(point + 1).toLowerCase(Locale.ROOT);
    }

    private static String nomLisible(String nom) {
        if (nom == null || nom.isBlank()) return "Média";
        String sansChemin = nom.replace('\\', '/');
        String dernier = sansChemin.substring(sansChemin.lastIndexOf('/') + 1);
        String nettoye = dernier.replaceAll("[\\p{Cntrl}]", "");
        return nettoye.substring(0, Math.min(nettoye.length(), 160));
    }

    private static boolean nomAutorise(String nom) {
        return nom != null
                && nom.matches("[0-9a-fA-F-]{36}\\.(?:jpg|jpeg|png|gif|webp|mp4|webm)")
                && FORMATS.containsKey(extension(nom));
    }

    private static boolean signatureValide(MultipartFile fichier, String extension) throws IOException {
        byte[] debut;
        try (InputStream contenu = fichier.getInputStream()) {
            debut = contenu.readNBytes(12);
        }
        return switch (extension) {
            case "jpg", "jpeg" -> debut.length >= 3
                    && (debut[0] & 0xff) == 0xff && (debut[1] & 0xff) == 0xd8 && (debut[2] & 0xff) == 0xff;
            case "png" -> debut.length >= 8
                    && (debut[0] & 0xff) == 0x89 && debut[1] == 'P' && debut[2] == 'N' && debut[3] == 'G'
                    && debut[4] == 0x0d && debut[5] == 0x0a && debut[6] == 0x1a && debut[7] == 0x0a;
            case "gif" -> debut.length >= 6
                    && (texte(debut, 0, "GIF87a") || texte(debut, 0, "GIF89a"));
            case "webp" -> debut.length >= 12 && texte(debut, 0, "RIFF") && texte(debut, 8, "WEBP");
            case "mp4" -> debut.length >= 8 && texte(debut, 4, "ftyp");
            case "webm" -> debut.length >= 4
                    && (debut[0] & 0xff) == 0x1a && (debut[1] & 0xff) == 0x45
                    && (debut[2] & 0xff) == 0xdf && (debut[3] & 0xff) == 0xa3;
            default -> false;
        };
    }

    private static boolean texte(byte[] valeur, int debut, String attendu) {
        for (int i = 0; i < attendu.length(); i++) {
            if (valeur[debut + i] != attendu.charAt(i)) return false;
        }
        return true;
    }

    private record FormatMedia(String mime, String type, boolean video) { }
}
