package com.autoprime.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limitation des tentatives de connexion (protection contre le bourrage
 * d'identifiants / force brute).
 *
 * Le compteur est tenu par couple identifiant + adresse IP, en mémoire :
 * au-delà de `max-tentatives` échecs dans la fenêtre, les tentatives sont
 * refusées jusqu'à la fin de la fenêtre. Une connexion réussie remet le
 * compteur à zéro.
 *
 * Limite connue : l'état est local au processus ; avec plusieurs instances,
 * chaque instance compte séparément.
 */
@Component
public class LimiteurConnexions {

    private static final class Etat {
        private int echecs;
        private Instant fenetre = Instant.now();
        private Instant blocage;
    }

    private final Map<String, Etat> etats = new ConcurrentHashMap<>();
    private final int maxTentatives;
    private final Duration fenetre;
    private final Duration dureeBlocage;

    public LimiteurConnexions(
            @Value("${app.auth.connexion.max-tentatives:5}") int maxTentatives,
            @Value("${app.auth.connexion.fenetre-minutes:15}") long fenetreMinutes,
            @Value("${app.auth.connexion.blocage-minutes:15}") long blocageMinutes) {
        this.maxTentatives = Math.max(1, maxTentatives);
        this.fenetre = Duration.ofMinutes(Math.max(1, fenetreMinutes));
        this.dureeBlocage = Duration.ofMinutes(Math.max(1, blocageMinutes));
    }

    /** Vrai si le couple identifiant + IP est bloqué. */
    public boolean estBloque(String cle) {
        Etat etat = etats.get(cle);
        if (etat == null) {
            return false;
        }
        synchronized (etat) {
            if (etat.blocage == null) {
                return false;
            }
            if (Instant.now().isBefore(etat.blocage)) {
                return true;
            }
            etats.remove(cle, etat);
            return false;
        }
    }

    /** Enregistre un échec et bloque le couple au-delà du seuil. */
    public void echec(String cle) {
        if (cle == null) {
            return;
        }
        Instant maintenant = Instant.now();
        Etat etat = etats.computeIfAbsent(cle, k -> new Etat());
        synchronized (etat) {
            if (maintenant.isAfter(etat.fenetre.plus(fenetre))) {
                etat.echecs = 0;
                etat.fenetre = maintenant;
                etat.blocage = null;
            }
            etat.echecs++;
            if (etat.echecs >= maxTentatives) {
                etat.blocage = maintenant.plus(dureeBlocage);
            }
        }
        if (etats.size() > 10_000) {
            purger();
        }
    }

    /** Connexion réussie : le compteur du couple est effacé. */
    public void reussite(String cle) {
        if (cle != null) {
            etats.remove(cle);
        }
    }

    /** Retire les entrées dont la fenêtre et le blocage sont terminés. */
    private void purger() {
        Instant maintenant = Instant.now();
        etats.entrySet().removeIf(entree -> {
            Etat etat = entree.getValue();
            synchronized (etat) {
                Instant fin = etat.blocage != null ? etat.blocage : etat.fenetre.plus(fenetre);
                return maintenant.isAfter(fin);
            }
        });
    }
}
