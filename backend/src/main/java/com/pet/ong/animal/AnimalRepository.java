package com.pet.ong.animal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;

public interface AnimalRepository extends JpaRepository<Animal, UUID> {
    Page<Animal> findByStatus(StatusAnimal status, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Animal> findWithLockById(UUID id);

    @Query("""
        SELECT a FROM Animal a
        WHERE a.status = :status
        AND (:porte IS NULL OR a.porte = :porte)
        AND (:especie IS NULL OR
             LOWER(a.especie) LIKE LOWER(CONCAT('%', :especie, '%')))
        AND (:idadeMin IS NULL OR a.idadeMeses >= :idadeMin)
        AND (:idadeMax IS NULL OR a.idadeMeses <= :idadeMax)
        """)
    Page<Animal> buscarVitrine(
            @Param("status") StatusAnimal status,
            @Param("porte") PorteAnimal porte,
            @Param("especie") String especie,
            @Param("idadeMin") Integer idadeMin,
            @Param("idadeMax") Integer idadeMax,
            Pageable pageable
    );
}