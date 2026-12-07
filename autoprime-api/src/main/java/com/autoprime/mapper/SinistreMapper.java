package com.autoprime.mapper;

import com.autoprime.dto.SinistreDTO;
import com.autoprime.entity.Sinistre;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/** Conversion Entité {@code Sinistre} ↔ DTO {@code SinistreDTO}. */
public final class SinistreMapper {

    private SinistreMapper() {
    }

    public static SinistreDTO toDTO(Sinistre entity) {
        if (entity == null) {
            return null;
        }
        SinistreDTO dto = new SinistreDTO();
        dto.setId(entity.getId());
        dto.setClient(entity.getClient());
        dto.setTelephone(entity.getTelephone());
        dto.setVehicule(entity.getVehicule());
        dto.setImmatriculation(entity.getImmatriculation());
        dto.setDateIncident(entity.getDateIncident());
        dto.setDescription(entity.getDescription());
        dto.setGravite(entity.getGravite());
        dto.setJustificatifs(entity.getJustificatifs() == null
                ? new ArrayList<>()
                : new ArrayList<>(entity.getJustificatifs()));
        dto.setStatut(entity.getStatut());
        dto.setDecision(entity.getDecision());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    public static List<SinistreDTO> toDTO(List<Sinistre> entities) {
        return entities.stream()
                .map(SinistreMapper::toDTO)
                .collect(Collectors.toList());
    }

    /** Corps d'un POST : le client ne choisit ni l'id, ni le statut, ni la décision. */
    public static Sinistre toEntity(SinistreDTO dto) {
        Sinistre entity = new Sinistre();
        entity.setClient(dto.getClient());
        entity.setTelephone(dto.getTelephone());
        entity.setVehicule(dto.getVehicule());
        entity.setImmatriculation(dto.getImmatriculation());
        entity.setDateIncident(dto.getDateIncident());
        entity.setDescription(dto.getDescription());
        entity.setGravite(dto.getGravite());
        entity.setJustificatifs(dto.getJustificatifs() == null
                ? new ArrayList<>()
                : new ArrayList<>(dto.getJustificatifs()));
        return entity;
    }
}
