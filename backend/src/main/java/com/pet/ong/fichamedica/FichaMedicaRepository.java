package com.pet.ong.fichamedica;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface FichaMedicaRepository extends JpaRepository<FichaMedica, UUID> {

    Optional<FichaMedica> findByIdAndAnimalId(UUID id, UUID animalId);
}
