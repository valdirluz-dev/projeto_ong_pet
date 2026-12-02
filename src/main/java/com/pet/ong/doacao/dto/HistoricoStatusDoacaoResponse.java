package com.pet.ong.doacao.dto;

import com.pet.ong.doacao.HistoricoStatusDoacao;
import com.pet.ong.doacao.StatusDoacao;
import java.time.Instant;

public record HistoricoStatusDoacaoResponse(
    StatusDoacao status,
    Instant alteradoEm
) {
    public static HistoricoStatusDoacaoResponse de(HistoricoStatusDoacao historico) {
        return new HistoricoStatusDoacaoResponse(
            historico.getStatus(),
            historico.getAlteradoEm()
        );
    }
}
