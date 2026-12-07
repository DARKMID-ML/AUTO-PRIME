package com.autoprime.config;

import com.autoprime.dto.JustificatifDTO;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.ArrayList;
import java.util.List;

/**
 * Stocke la liste des justificatifs dans une colonne texte, au format JSON.
 *
 * Une demande contient au plus quelques pièces jointes et l'API les renvoie
 * telles quelles au front (types TS `Justificatif[]`) : une table de détail
 * n'apporterait rien tant que les fichiers ne sont pas réellement uploadés.
 */
@Converter
public class JustificatifsConverter implements AttributeConverter<List<JustificatifDTO>, String> {

    private static final ObjectMapper JSON = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    private static final TypeReference<List<JustificatifDTO>> LISTE = new TypeReference<>() {
    };

    @Override
    public String convertToDatabaseColumn(List<JustificatifDTO> justificatifs) {
        if (justificatifs == null || justificatifs.isEmpty()) {
            return "[]";
        }
        try {
            return JSON.writeValueAsString(justificatifs);
        } catch (Exception e) {
            throw new IllegalArgumentException("Justificatifs illisibles", e);
        }
    }

    @Override
    public List<JustificatifDTO> convertToEntityAttribute(String brut) {
        if (brut == null || brut.isBlank()) {
            return new ArrayList<>();
        }
        try {
            return JSON.readValue(brut, LISTE);
        } catch (Exception e) {
            // Contenu corrompu : mieux vaut une demande sans pièce jointe qu'un 500.
            return new ArrayList<>();
        }
    }
}
