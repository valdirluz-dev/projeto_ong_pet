package com.pet.ong.animal;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.Optional;
import java.util.UUID;

public interface AnimalRepository extends JpaRepository<Animal, UUID> {

    /** Busca o animal travando a linha, para serializar decisões de adoção concorrentes. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Animal> findWithLockById(UUID id);
}
