package com.autoprime.repository;

import com.autoprime.entity.ConfigurationMetaCompte;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConfigurationMetaCompteRepository extends JpaRepository<ConfigurationMetaCompte, String> {

    List<ConfigurationMetaCompte> findAllByOrderByNomPageAsc();

    Optional<ConfigurationMetaCompte> findFirstBySelectionneTrue();
}
