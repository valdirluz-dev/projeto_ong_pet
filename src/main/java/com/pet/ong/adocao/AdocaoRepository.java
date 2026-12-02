package com.pet.ong.adocao;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AdocaoRepository extends JpaRepository<Adocao, UUID> {

    boolean existsByAdotanteIdAndAnimalIdAndStatus(
            UUID adotanteId, UUID animalId, Adocao.Status status);
}