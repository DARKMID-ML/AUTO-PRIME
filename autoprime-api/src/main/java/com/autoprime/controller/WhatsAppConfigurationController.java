package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.service.WhatsAppConfigurationService;
import com.autoprime.service.WhatsAppNotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/whatsapp")
public class WhatsAppConfigurationController {

    private final WhatsAppConfigurationService configurationService;
    private final WhatsAppNotificationService notificationService;

    public WhatsAppConfigurationController(WhatsAppConfigurationService configurationService,
                                           WhatsAppNotificationService notificationService) {
        this.configurationService = configurationService;
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<?> lire(HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.ok(configurationService.lire());
    }

    @PutMapping
    public ResponseEntity<?> enregistrer(@RequestBody WhatsAppConfigurationService.Demande demande,
                                         HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            return ResponseEntity.ok(configurationService.enregistrer(demande));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        }
    }

    @PostMapping("/test")
    public ResponseEntity<?> envoyerTest(HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            notificationService.envoyerTest();
            return ResponseEntity.ok(Map.of("message", "Message WhatsApp de test envoyé."));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        } catch (RestClientException | IllegalStateException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("erreur", "Meta n'a pas accepté le message de test. Vérifiez le jeton, le numéro et le modèle approuvé."));
        }
    }
}
