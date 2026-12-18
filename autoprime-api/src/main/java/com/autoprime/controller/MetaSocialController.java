package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.service.MetaSocialService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;

import java.net.URI;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/meta")
public class MetaSocialController {

    private static final Logger LOGGER = LoggerFactory.getLogger(MetaSocialController.class);

    private final MetaSocialService service;

    public MetaSocialController(MetaSocialService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<?> lire(HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.ok(service.lire());
    }

    @PostMapping("/connect")
    public ResponseEntity<?> connecter(HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            return ResponseEntity.ok(Map.of("authorizationUrl", service.creerUrlAutorisation()));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        }
    }

    @GetMapping("/callback")
    public ResponseEntity<Void> callback(@RequestParam(required = false) String code,
                                         @RequestParam(required = false) String state,
                                         @RequestParam(required = false, name = "error") String erreurMeta) {
        try {
            service.traiterCallback(code, state, erreurMeta);
            return redirection(service.urlAdmin(true));
        } catch (IllegalArgumentException | IllegalStateException | RestClientException exception) {
            LOGGER.warn("Échec de la connexion Meta : {}", exception.getMessage());
            return redirection(service.urlAdmin(false));
        }
    }

    @PutMapping("/compte")
    public ResponseEntity<?> selectionner(@RequestBody MetaSocialService.DemandeSelection demande,
                                          HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            return ResponseEntity.ok(service.selectionner(demande == null ? null : demande.idPage()));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        }
    }

    @DeleteMapping
    public ResponseEntity<Void> deconnecter(HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        service.deconnecter();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/publier")
    public ResponseEntity<?> publier(@RequestBody MetaSocialService.DemandePublication demande,
                                     HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            return ResponseEntity.ok(service.publier(demande));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        } catch (IllegalStateException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("erreur", "Le secret Meta enregistré est illisible. Vérifiez SMTP_CONFIG_ENCRYPTION_KEY côté API."));
        }
    }

    private static ResponseEntity<Void> redirection(URI destination) {
        return ResponseEntity.status(HttpStatus.FOUND).location(destination).build();
    }
}
