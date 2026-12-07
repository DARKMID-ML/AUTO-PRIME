package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.dto.DemandeLocationDTO;
import com.autoprime.service.DemandeLocationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** API demandes de location : dépôt public, traitement réservé aux comptes connectés. */
@RestController
@RequestMapping("/api/demandes/location")
public class DemandeLocationController {

    private final DemandeLocationService service;

    public DemandeLocationController(DemandeLocationService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<DemandeLocationDTO>> getAll(HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DemandeLocationDTO> getById(@PathVariable Long id,
                                                      HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        DemandeLocationDTO demande = service.getById(id);
        return demande == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(demande);
    }

    /** Formulaire public : le client envoie sa demande de location. */
    @PostMapping
    public DemandeLocationDTO create(@Valid @RequestBody DemandeLocationDTO dto) {
        return service.create(dto);
    }

    /** Valider ou refuser une demande ({statut, motifRefus}). */
    @PatchMapping("/{id}/statut")
    public ResponseEntity<DemandeLocationDTO> changerStatut(@PathVariable Long id,
                                                            @RequestBody Map<String, String> corps,
                                                            HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        DemandeLocationDTO modifiee = service.changerStatut(
                id,
                corps.getOrDefault("statut", "en_attente"),
                corps.get("motifRefus"));
        return modifiee == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(modifiee);
    }

    /** Suppression réservée à l'administrateur (ou au mainteneur). */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, HttpServletRequest requete) {
        if (!AccesRole.peutAdministrer(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        if (!service.delete(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
