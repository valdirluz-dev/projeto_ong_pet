package com.pet.ong.item;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ItemRepository extends JpaRepository<Item, UUID> {
    List<Item> findByAtivoTrueOrderByNomeAsc();
    Optional<Item> findByIdAndAtivoTrue(UUID id);
    List<Item> findAllByOrderByNomeAsc();
}
