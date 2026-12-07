package com.autoprime.service;

import com.autoprime.dto.DemandeLocationDTO;
import com.autoprime.entity.DemandeLocation;
import com.autoprime.mapper.DemandeLocationMapper;
import com.autoprime.repository.DemandeLocationRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

/** Service de gestion des demandes de location. */
@Service
public class DemandeLocationService {

    private final DemandeLocationRepository repository;

    public DemandeLocationService(DemandeLocationRepository repository) {
        this.repository = repository;
    }

    /** Toutes les demandes, de la plus récente à la plus ancienne. */
    public List<DemandeLocationDTO> getAll() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(DemandeLocation::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(DemandeLocationMapper::toDTO)
                .toList();
    }

    public DemandeLocationDTO getById(Long id) {
        return repository.findById(id)
                .map(DemandeLocationMapper::toDTO)
                .orElse(null);
    }

    /** Création d'une demande : le statut et la date sont fixés par le serveur. */
    public DemandeLocationDTO create(DemandeLocationDTO dto) {
        DemandeLocation entity = DemandeLocationMapper.toEntity(dto);
        entity.setStatut("en_attente");
        return DemandeLocationMapper.toDTO(repository.save(entity));
    }

    /** Valide ou refuse une demande (motif obligatoire en cas de refus côté front). */
    public DemandeLocationDTO changerStatut(Long id, String statut, String motifRefus) {
        return repository.findById(id)
                .map(entity -> {
                    if (statut != null && !statut.isBlank()) {
                        entity.setStatut(statut);
                    }
                    entity.setMotifRefus("refusee".equals(entity.getStatut()) ? motifRefus : null);
                    return DemandeLocationMapper.toDTO(repository.save(entity));
                })
                .orElse(null);
    }

    public boolean delete(Long id) {
        if (!repository.existsById(id)) {
            return false;
        }
        repository.deleteById(id);
        return true;
    }
}
