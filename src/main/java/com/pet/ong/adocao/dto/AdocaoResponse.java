package com.pet.ong.adocao.dto;

import com.pet.ong.adocao.Adocao;
import com.pet.ong.adocao.StatusAdocao;

import java.time.Instant;
import java.util.UUID;

public record AdocaoResponse(
        UUID id,
        UUID adotanteId,
        String adotanteNome,
        UUID animalId,
        String animalNome,
        StatusAdocao status,
        Instant dataSolicitacao,
        Instant dataDecisao,
        UUID decididoPorId,
        String motivoReprovacao
) {

    public static AdocaoResponse de(Adocao adocao) {
        return new AdocaoResponse(
                adocao.getId(),
                adocao.getAdotante().getId(),
                adocao.getAdotante().getNome(),
                adocao.getAnimal().getId(),
                adocao.getAnimal().getNome(),
                adocao.getStatus(),
                adocao.getDataSolicitacao(),
                adocao.getDataDecisao(),
                adocao.getDecididoPor() != null ? adocao.getDecididoPor().getId() : null,
                adocao.getMotivoReprovacao()
        );
    }
}
