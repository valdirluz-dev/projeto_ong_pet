package com.pet.ong.doacao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.UUID;

public interface ItemDoacaoRepository extends JpaRepository<ItemDoacao, UUID> {
    @Query("select coalesce(sum(itemDoacao.quantidadeDoada), 0) "
            + "from ItemDoacao itemDoacao where itemDoacao.item.id = :itemId")
    BigDecimal totalDoadoPorItem(@Param("itemId") UUID itemId);
}
