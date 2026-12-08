package com.autoprime.parametres;

import com.autoprime.ApiTestSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@TestPropertySource(properties = "app.media.storage-path=target/test-media-uploads")
class SiteMediaApiTest extends ApiTestSupport {

    private static final Path DOSSIER = Path.of("target/test-media-uploads");
    private final List<Path> fichiersCrees = new ArrayList<>();

    @AfterEach
    void nettoyerFichiersTeleverses() throws IOException {
        for (Path fichier : fichiersCrees) Files.deleteIfExists(fichier);
        fichiersCrees.clear();
    }

    @Test
    @DisplayName("l'envoi de média exige une session")
    void envoiReserve() throws Exception {
        MockMultipartFile fichier = new MockMultipartFile(
                "file", "photo.png", "image/png", signaturePng());

        mockMvc.perform(multipart("/api/site/medias").file(fichier))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("une image validée est consultable publiquement après envoi")
    void envoiPuisLecturePublique() throws Exception {
        MockMultipartFile fichier = new MockMultipartFile(
                "file", "photo.png", "text/plain", signaturePng());

        String source = mockMvc.perform(multipart("/api/site/medias")
                        .file(fichier)
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("image"))
                .andReturn().getResponse().getContentAsString();

        String url = json.readTree(source).get("source").asText();
        String nom = Path.of(url).getFileName().toString();
        fichiersCrees.add(DOSSIER.resolve(nom));

        mockMvc.perform(get(url))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(signaturePng()));
    }

    @Test
    @DisplayName("un fichier dont le contenu n'est pas une image ou vidéo est refusé")
    void formatNonPrisEnCharge() throws Exception {
        MockMultipartFile fichier = new MockMultipartFile(
                "file", "document.png", "image/png", "pas une image".getBytes());

        mockMvc.perform(multipart("/api/site/medias")
                        .file(fichier)
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").exists());
    }

    @Test
    @DisplayName("une vidéo téléversée accepte la lecture par plages d'octets")
    void videoLisibleParPlages() throws Exception {
        byte[] contenu = signatureMp4();
        MockMultipartFile fichier = new MockMultipartFile(
                "file", "clip.mp4", "video/mp4", contenu);

        String reponse = mockMvc.perform(multipart("/api/site/medias")
                        .file(fichier)
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("video"))
                .andReturn().getResponse().getContentAsString();

        String url = json.readTree(reponse).get("source").asText();
        String nom = Path.of(url).getFileName().toString();
        fichiersCrees.add(DOSSIER.resolve(nom));

        mockMvc.perform(get(url).header("Range", "bytes=0-3"))
                .andExpect(status().isPartialContent())
                .andExpect(content().contentType(MediaType.parseMediaType("video/mp4")))
                .andExpect(content().bytes(new byte[]{0, 0, 0, 24}));
    }

    private static byte[] signaturePng() {
        return new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
    }

    private static byte[] signatureMp4() {
        return new byte[]{0, 0, 0, 24, 'f', 't', 'y', 'p', 'i', 's', 'o', 'm'};
    }
}
