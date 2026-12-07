package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.dto.SinistreDTO;
import com.autoprime.service.SinistreService;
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

/** API sinistres : déclaration publique, examen et décision par les comptes connectés. */
@RestController
@RequestMapping("/api/sinistres")
public class SinistreController {

    private final SinistreService service;

    public SinistreController(SinistreService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<SinistreDTO>> getAll(HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SinistreDTO> getById(@PathVariable Long id, HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        SinistreDTO sinistre = service.getById(id);
        return sinistre == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(sinistre);
    }

    /** Le client signale un problème depuis « Mes demandes ». */
    @PostMapping
    public SinistreDTO create(@Valid @RequestBody SinistreDTO dto) {
        return service.create(dto);
    }

    /** Mise en examen, acceptation ou refus ({statut, decision}). */
    @PatchMapping("/{id}/statut")
    public ResponseEntity<SinistreDTO> changerStatut(@PathVariable Long id,
                                                     @RequestBody Map<String, String> corps,
                                                     HttpServletRequest requete) {
        if (!AccesRole.peutTraiterDemandes(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        SinistreDTO modifie = service.changerStatut(
                id,
                corps.getOrDefault("statut", "en_examen"),
                corps.get("decision"));
        return modifie == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(modifie);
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
