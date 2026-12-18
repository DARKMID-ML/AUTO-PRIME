package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.dto.VehiculeDTO;
import com.autoprime.service.PublicationVehiculeService;
import com.autoprime.service.VehiculeService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;

/** API vehicules. Toutes les réponses sont des DTOs (JSON en français).
 *
 * GET    /api/vehicules                  → catalogue (filtre optionnel ?service=Vente)
 * GET    /api/vehicules/{id}                → un véhicule
 * POST   /api/vehicules                  → créer (compte connecté)
 * PUT    /api/vehicules/{id}             → mettre à jour (compte connecté)
 * DELETE /api/vehicules/{id}             → supprimer (compte connecté)
 * GET    /api/vehicules/{id}/annonce     → annonce Marketplace prête à coller
 * POST   /api/vehicules/{id}/publier     → publier sur Facebook / préparer Marketplace
 */
@RestController
@RequestMapping("/api/vehicules")
public class VehiculeController {

    private final VehiculeService service;
    private final PublicationVehiculeService publication;

    public VehiculeController(VehiculeService service, PublicationVehiculeService publication) {
        this.service = service;
        this.publication = publication;
    }

    @GetMapping
    public List<VehiculeDTO> getAll(
            @RequestParam(value = "service", required = false) String filtreService) {
        if (filtreService != null && !filtreService.isBlank()) {
            return service.getByService(filtreService);
        }
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<VehiculeDTO> getById(@PathVariable Long id) {
        VehiculeDTO vehicule = service.getById(id);
        return vehicule == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(vehicule);
    }

    @PostMapping
    public ResponseEntity<VehiculeDTO> create(@Valid @RequestBody VehiculeDTO dto,
                                              HttpServletRequest requete) {
        if (!AccesRole.peutGererCatalogue(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        dto.setId(null);
        return ResponseEntity.ok(service.save(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @Valid @RequestBody VehiculeDTO dto,
                                    HttpServletRequest requete) {
        if (!AccesRole.peutGererCatalogue(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("erreur", "Accès refusé."));
        }
        if (service.getById(id) == null) {
            return ResponseEntity.notFound().build();
        }
        dto.setId(id);
        return ResponseEntity.ok(service.save(dto));
    }

    /** Annonce Marketplace prête à coller (aucune publication, aucun effet de bord). */
    @GetMapping("/{id}/annonce")
    public ResponseEntity<?> annonce(@PathVariable Long id, HttpServletRequest requete) {
        if (!AccesRole.peutGererCatalogue(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("erreur", "Accès refusé."));
        }
        VehiculeDTO vehicule = service.getById(id);
        if (vehicule == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(publication.annonce(vehicule));
    }

    /** Publie sur la Page Facebook et/ou prépare l'annonce Marketplace. */
    @PostMapping("/{id}/publier")
    public ResponseEntity<?> publier(@PathVariable Long id,
                                     @RequestBody(required = false) PublicationVehiculeService.Demande demande,
                                     HttpServletRequest requete) {
        if (!AccesRole.peutGererCatalogue(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("erreur", "Accès refusé."));
        }
        if (service.getById(id) == null) {
            return ResponseEntity.notFound().build();
        }
        try {
            return ResponseEntity.ok(publication.publier(id, demande));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest()
                    .body(Map.of("erreur", exception.getMessage() == null
                            ? "Publication impossible." : exception.getMessage()));
        } catch (IllegalStateException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("erreur", "Meta n'a pas accepté la publication. Vérifiez la connexion Facebook dans les paramètres."));
        } catch (RestClientException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("erreur", "Impossible de joindre l'API Facebook pour publier cette annonce."));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id,
                                    HttpServletRequest requete) {
        if (!AccesRole.peutGererCatalogue(requete)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("erreur", "Accès refusé."));
        }
        if (service.getById(id) == null) {
            return ResponseEntity.notFound().build();
        }
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
