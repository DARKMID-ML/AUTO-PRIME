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
import java.util.Base64;
import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@TestPropertySource(properties = "app.media.storage-path=target/test-media-uploads")
class SiteMediaApiTest extends ApiTestSupport {

    private static final Path DOSSIER = Path.of("target/test-media-uploads").toAbsolutePath().normalize();
    private static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/rWQAAAAASUVORK5CYII=");
    private final List<Path> fichiersCrees = new ArrayList<>();

    @AfterEach
    void nettoyerFichiersTeleverses() throws IOException {
        for (Path fichier : fichiersCrees) Files.deleteIfExists(fichier);
        fichiersCrees.clear();
        if (Files.isDirectory(DOSSIER)) Files.deleteIfExists(DOSSIER);
    }

    @Test
    @DisplayName("le téléversement exige une session")
    void televersementPrive() throws Exception {
        mockMvc.perform(multipart("/api/site/medias")
                        .file(new MockMultipartFile("file", "photo.png", "image/png", PNG)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("le contrat Atelier historique reste compatible")
    void contratAtelierHistorique() throws Exception {
        String corps = mockMvc.perform(multipart("/api/site/medias")
                        .file(new MockMultipartFile("file", "hero.png", "image/png", PNG))
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("image"))
                .andExpect(jsonPath("$.source").exists())
                .andReturn().getResponse().getContentAsString();

        String source = json.readTree(corps).get("source").asText();
        Path fichier = DOSSIER.resolve(Path.of(source).getFileName().toString());
        fichiersCrees.add(fichier);

        mockMvc.perform(get(source))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(PNG));
    }

    @Test
    @DisplayName("les routes actuelles permettent la lecture et la suppression admin")
    void contratActuelLectureEtSuppression() throws Exception {
        String corps = mockMvc.perform(multipart("/api/site/media")
                        .file(new MockMultipartFile("fichier", "hero.png", "image/png", PNG))
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("image"))
                .andExpect(jsonPath("$.nom").value("hero.png"))
                .andReturn().getResponse().getContentAsString();

        String url = json.readTree(corps).get("url").asText();
        Path fichier = DOSSIER.resolve(Path.of(url).getFileName().toString());
        fichiersCrees.add(fichier);

        mockMvc.perform(get(url))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(PNG));

        mockMvc.perform(delete(url).header("Authorization", bearer(tokenDev())))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("un fichier dont le contenu ne correspond pas au format annoncé est refusé")
    void contenuInvalide() throws Exception {
        mockMvc.perform(multipart("/api/site/media")
                        .file(new MockMultipartFile("fichier", "document.png", "image/png", "pas une image".getBytes()))
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erreur").exists());
    }

    @Test
    @DisplayName("une vidéo accepte la lecture par plages d'octets")
    void videoLisibleParPlages() throws Exception {
        byte[] contenu = {0, 0, 0, 24, 'f', 't', 'y', 'p', 'i', 's', 'o', 'm'};
        String corps = mockMvc.perform(multipart("/api/site/medias")
                        .file(new MockMultipartFile("file", "clip.mp4", "video/mp4", contenu))
                        .header("Authorization", bearer(tokenDev())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("video"))
                .andReturn().getResponse().getContentAsString();

        String source = json.readTree(corps).get("source").asText();
        fichiersCrees.add(DOSSIER.resolve(Path.of(source).getFileName().toString()));

        mockMvc.perform(get(source).header("Range", "bytes=0-3"))
                .andExpect(status().isPartialContent())
                .andExpect(content().contentType(MediaType.parseMediaType("video/mp4")))
                .andExpect(content().bytes(new byte[]{0, 0, 0, 24}));
    }
}
