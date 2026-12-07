package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.dto.DemandeEssaiDTO;
import com.autoprime.service.DemandeEssaiService;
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

/** API demandes d'essai : dépôt public, traitement réservé aux comptes connectés. */
@RestController
@RequestMapping("/api/demandes/essai")
public class DemandeEssaiController {

    private final DemandeEssaiService service;

    public DemandeEssaiController(DemandeEssaiService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<DemandeEssaiDTO>> getAll(HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DemandeEssaiDTO> getById(@PathVariable Long id,
                                                   HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        DemandeEssaiDTO demande = service.getById(id);
        return demande == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(demande);
    }

    /** Formulaire public : le client demande un essai. */
    @PostMapping
    public DemandeEssaiDTO create(@Valid @RequestBody DemandeEssaiDTO dto) {
        return service.create(dto);
    }

    /** Valider ou refuser une demande ({statut, motifRefus}). */
    @PatchMapping("/{id}/statut")
    public ResponseEntity<DemandeEssaiDTO> changerStatut(@PathVariable Long id,
                                                         @RequestBody Map<String, String> corps,
                                                         HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        DemandeEssaiDTO modifiee = service.changerStatut(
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
