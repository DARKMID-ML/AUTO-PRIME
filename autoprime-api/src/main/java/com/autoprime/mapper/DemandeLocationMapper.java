package com.autoprime.mapper;

import com.autoprime.dto.DemandeLocationDTO;
import com.autoprime.entity.DemandeLocation;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/** Conversion Entité {@code DemandeLocation} ↔ DTO {@code DemandeLocationDTO}. */
public final class DemandeLocationMapper {

    private DemandeLocationMapper() {
    }

    public static DemandeLocationDTO toDTO(DemandeLocation entity) {
        if (entity == null) {
            return null;
        }
        DemandeLocationDTO dto = new DemandeLocationDTO();
        dto.setId(entity.getId());
        dto.setClient(entity.getClient());
        dto.setTelephone(entity.getTelephone());
        dto.setEmail(entity.getEmail());
        dto.setVehicule(entity.getVehicule());
        dto.setDateDebut(entity.getDateDebut());
        dto.setDateFin(entity.getDateFin());
        dto.setJours(entity.getJours());
        dto.setMessage(entity.getMessage());
        dto.setJustificatifs(entity.getJustificatifs() == null
                ? new ArrayList<>()
                : new ArrayList<>(entity.getJustificatifs()));
        dto.setStatut(entity.getStatut());
        dto.setMotifRefus(entity.getMotifRefus());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    public static List<DemandeLocationDTO> toDTO(List<DemandeLocation> entities) {
        return entities.stream()
                .map(DemandeLocationMapper::toDTO)
                .collect(Collectors.toList());
    }

    /** Corps d'un POST : le client ne choisit ni l'id, ni le statut, ni la date de création. */
    public static DemandeLocation toEntity(DemandeLocationDTO dto) {
        DemandeLocation entity = new DemandeLocation();
        entity.setClient(dto.getClient());
        entity.setTelephone(dto.getTelephone());
        entity.setEmail(dto.getEmail());
        entity.setVehicule(dto.getVehicule());
        entity.setDateDebut(dto.getDateDebut());
        entity.setDateFin(dto.getDateFin());
        entity.setJours(dto.getJours());
        entity.setMessage(dto.getMessage());
        entity.setJustificatifs(dto.getJustificatifs() == null
                ? new ArrayList<>()
                : new ArrayList<>(dto.getJustificatifs()));
        return entity;
    }
}
