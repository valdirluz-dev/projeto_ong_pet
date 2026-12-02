package com.pet.ong.doacao.dto;

import com.pet.ong.doacao.*;
import com.pet.ong.usuario.dto.UsuarioResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record DoacaoResponse(
    UUID id,
    UUID doadorId,
    UsuarioResponse doador,
    StatusDoacao status,
    Instant dataDoacao,
    List<ItemResponse> itens,
    List<HistoricoStatusDoacaoResponse> historico
) {
    public record ItemResponse(
        UUID id,
        UUID itemId,
        String nome,
        BigDecimal quantidade,
        String unidadeMedida
    ) {}

    public static DoacaoResponse de(
        Doacao d,
        List<HistoricoStatusDoacaoResponse> historico
    ) {
        return new DoacaoResponse(
            d.getId(),
            d.getDoador().getId(),
            new UsuarioResponse(
                d.getDoador().getId(),
                d.getDoador().getNome(),
                d.getDoador().getEmail(),
                d.getDoador().getPerfil()
            ),
            d.getStatus(),
            d.getDataDoacao(),
            d.getItens().stream().map(i -> new ItemResponse(
                i.getId(),
                i.getItem().getId(),
                i.getItem().getNome(),
                i.getQuantidadeDoada(),
                i.getItem().getUnidadeMedida()
            )).toList(),
            historico
        );
    }
}
