package com.autoprime.repository;

import com.autoprime.entity.Sinistre;
import org.springframework.data.jpa.repository.JpaRepository;

/** Accès aux données de la table "sinistres". */
public interface SinistreRepository extends JpaRepository<Sinistre, Long> {
}
