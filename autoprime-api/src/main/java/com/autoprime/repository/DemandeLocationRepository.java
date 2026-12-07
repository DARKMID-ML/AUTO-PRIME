package com.autoprime.repository;

import com.autoprime.entity.DemandeLocation;
import org.springframework.data.jpa.repository.JpaRepository;

/** Accès aux données de la table "demandes_location". */
public interface DemandeLocationRepository extends JpaRepository<DemandeLocation, Long> {
}
