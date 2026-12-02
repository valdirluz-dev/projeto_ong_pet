package com.pet.ong.doacao.dto;

import com.pet.ong.doacao.HistoricoStatusDoacao;
import com.pet.ong.doacao.StatusDoacao;
import java.time.Instant;
import java.util.UUID;

public record HistoricoStatusDoacaoResponse(
    UUID id,
    StatusDoacao status,
    Instant alteradoEm
) {
    public static HistoricoStatusDoacaoResponse de(HistoricoStatusDoacao historico) {
        return new HistoricoStatusDoacaoResponse(
            historico.getId(),
            historico.getStatus(),
            historico.getAlteradoEm()
        );
    }
}
