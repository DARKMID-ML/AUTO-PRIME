package com.autoprime.repository;

import com.autoprime.entity.DemandeEssai;
import org.springframework.data.jpa.repository.JpaRepository;

/** Accès aux données de la table "demandes_essai". */
public interface DemandeEssaiRepository extends JpaRepository<DemandeEssai, Long> {
}
