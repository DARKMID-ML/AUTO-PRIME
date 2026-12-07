package com.autoprime.mapper;

import com.autoprime.dto.DemandeEssaiDTO;
import com.autoprime.entity.DemandeEssai;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/** Conversion Entité {@code DemandeEssai} ↔ DTO {@code DemandeEssaiDTO}. */
public final class DemandeEssaiMapper {

    private DemandeEssaiMapper() {
    }

    public static DemandeEssaiDTO toDTO(DemandeEssai entity) {
        if (entity == null) {
            return null;
        }
        DemandeEssaiDTO dto = new DemandeEssaiDTO();
        dto.setId(entity.getId());
        dto.setClient(entity.getClient());
        dto.setTelephone(entity.getTelephone());
        dto.setEmail(entity.getEmail());
        dto.setVehicule(entity.getVehicule());
        dto.setDateEssai(entity.getDateEssai());
        dto.setMessage(entity.getMessage());
        dto.setJustificatifs(entity.getJustificatifs() == null
                ? new ArrayList<>()
                : new ArrayList<>(entity.getJustificatifs()));
        dto.setStatut(entity.getStatut());
        dto.setMotifRefus(entity.getMotifRefus());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    public static List<DemandeEssaiDTO> toDTO(List<DemandeEssai> entities) {
        return entities.stream()
                .map(DemandeEssaiMapper::toDTO)
                .collect(Collectors.toList());
    }

    /** Corps d'un POST : le client ne choisit ni l'id, ni le statut, ni la date de création. */
    public static DemandeEssai toEntity(DemandeEssaiDTO dto) {
        DemandeEssai entity = new DemandeEssai();
        entity.setClient(dto.getClient());
        entity.setTelephone(dto.getTelephone());
        entity.setEmail(dto.getEmail());
        entity.setVehicule(dto.getVehicule());
        entity.setDateEssai(dto.getDateEssai());
        entity.setMessage(dto.getMessage());
        entity.setJustificatifs(dto.getJustificatifs() == null
                ? new ArrayList<>()
                : new ArrayList<>(dto.getJustificatifs()));
        return entity;
    }
}
