package com.autoprime.service;

import com.autoprime.dto.SinistreDTO;
import com.autoprime.entity.Sinistre;
import com.autoprime.mapper.SinistreMapper;
import com.autoprime.repository.SinistreRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

/** Service de gestion des sinistres signalés par les clients. */
@Service
public class SinistreService {

    private final SinistreRepository repository;

    public SinistreService(SinistreRepository repository) {
        this.repository = repository;
    }

    /** Tous les sinistres, du plus récent au plus ancien. */
    public List<SinistreDTO> getAll() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(Sinistre::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(SinistreMapper::toDTO)
                .toList();
    }

    public SinistreDTO getById(Long id) {
        return repository.findById(id)
                .map(SinistreMapper::toDTO)
                .orElse(null);
    }

    /** Déclaration d'un sinistre : le statut « recue » est fixé par le serveur. */
    public SinistreDTO create(SinistreDTO dto) {
        Sinistre entity = SinistreMapper.toEntity(dto);
        entity.setStatut("recue");
        return SinistreMapper.toDTO(repository.save(entity));
    }

    /** Mise en examen puis décision (acceptée / refusée) avec réponse au client. */
    public SinistreDTO changerStatut(Long id, String statut, String decision) {
        return repository.findById(id)
                .map(entity -> {
                    if (statut != null && !statut.isBlank()) {
                        entity.setStatut(statut);
                    }
                    entity.setDecision(decision);
                    return SinistreMapper.toDTO(repository.save(entity));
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
