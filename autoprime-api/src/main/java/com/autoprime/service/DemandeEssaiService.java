package com.autoprime.service;

import com.autoprime.dto.DemandeEssaiDTO;
import com.autoprime.entity.DemandeEssai;
import com.autoprime.mapper.DemandeEssaiMapper;
import com.autoprime.repository.DemandeEssaiRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

/** Service de gestion des demandes d'essai. */
@Service
public class DemandeEssaiService {

    private final DemandeEssaiRepository repository;

    public DemandeEssaiService(DemandeEssaiRepository repository) {
        this.repository = repository;
    }

    /** Toutes les demandes, de la plus récente à la plus ancienne. */
    public List<DemandeEssaiDTO> getAll() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(DemandeEssai::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(DemandeEssaiMapper::toDTO)
                .toList();
    }

    public DemandeEssaiDTO getById(Long id) {
        return repository.findById(id)
                .map(DemandeEssaiMapper::toDTO)
                .orElse(null);
    }

    /** Création d'une demande : le statut et la date sont fixés par le serveur. */
    public DemandeEssaiDTO create(DemandeEssaiDTO dto) {
        DemandeEssai entity = DemandeEssaiMapper.toEntity(dto);
        entity.setStatut("en_attente");
        return DemandeEssaiMapper.toDTO(repository.save(entity));
    }

    /** Valide ou refuse une demande (motif obligatoire en cas de refus côté front). */
    public DemandeEssaiDTO changerStatut(Long id, String statut, String motifRefus) {
        return repository.findById(id)
                .map(entity -> {
                    if (statut != null && !statut.isBlank()) {
                        entity.setStatut(statut);
                    }
                    entity.setMotifRefus("refusee".equals(entity.getStatut()) ? motifRefus : null);
                    return DemandeEssaiMapper.toDTO(repository.save(entity));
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
