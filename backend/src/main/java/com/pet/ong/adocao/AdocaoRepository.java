package com.pet.ong.adocao;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.Optional;
import java.util.UUID;

public interface AdocaoRepository extends JpaRepository<Adocao, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Adocao> findWithLockById(UUID id);

    java.util.List<Adocao> findByAdotanteEmailOrderByDataSolicitacaoDesc(String email);

    java.util.List<Adocao> findAllByOrderByDataSolicitacaoDesc();

    boolean existsByAnimalIdAndStatus(UUID animalId, StatusAdocao status);
}
