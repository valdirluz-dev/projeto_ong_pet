package com.pet.ong.doacao.dto;

import com.pet.ong.doacao.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record DoacaoResponse(
    UUID id, StatusDoacao status, Instant dataDoacao, List<ItemResponse> itens
) {
    public record ItemResponse(UUID itemId, String nome, BigDecimal quantidade) {}

    public static DoacaoResponse de(Doacao d) {
        return new DoacaoResponse(
            d.getId(), d.getStatus(), d.getDataDoacao(),
            d.getItens().stream().map(i -> new ItemResponse(
                i.getItem().getId(), i.getItem().getNome(), i.getQuantidadeDoada()
            )).toList()
        );
    }
}
