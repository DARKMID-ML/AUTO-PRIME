package com.autoprime.controller;

import com.autoprime.config.AccesRole;
import com.autoprime.service.SmtpConfigurationService;
import com.autoprime.service.SmtpNotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/smtp")
public class SmtpConfigurationController {

    private final SmtpConfigurationService configurationService;
    private final SmtpNotificationService notificationService;

    public SmtpConfigurationController(SmtpConfigurationService configurationService,
                                       SmtpNotificationService notificationService) {
        this.configurationService = configurationService;
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<?> lire(HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.ok(configurationService.lire());
    }

    @PutMapping
    public ResponseEntity<?> enregistrer(@RequestBody SmtpConfigurationService.Demande demande,
                                         HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            return ResponseEntity.ok(configurationService.enregistrer(demande));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        }
    }

    @PostMapping("/test")
    public ResponseEntity<?> envoyerTest(@RequestBody DemandeTest demande, HttpServletRequest request) {
        if (!AccesRole.estAdminOuDev(request)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            notificationService.envoyerTest(demande == null ? null : demande.email());
            return ResponseEntity.ok(Map.of("message", "E-mail de test envoyé."));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("erreur", exception.getMessage()));
        } catch (MailException | IllegalStateException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("erreur", "Le serveur SMTP n'a pas accepté l'e-mail de test. Vérifiez les paramètres et les identifiants."));
        }
    }

    public record DemandeTest(String email) {
    }
}
