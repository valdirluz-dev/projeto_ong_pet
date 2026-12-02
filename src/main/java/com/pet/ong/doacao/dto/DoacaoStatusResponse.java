package com.pet.ong.doacao.dto;

import com.pet.ong.doacao.StatusDoacao;
import java.time.Instant;
import java.util.UUID;

public class DoacaoStatusResponse {

    private UUID id;
    private StatusDoacao status;
    private Instant dataDoacao;

    public DoacaoStatusResponse() {
    }

    public DoacaoStatusResponse(
            UUID id,
            StatusDoacao status,
            Instant dataDoacao
    ) {
        this.id = id;
        this.status = status;
        this.dataDoacao = dataDoacao;
    }

    public UUID getId() {
        return id;
    }

    public StatusDoacao getStatus() {
        return status;
    }

    public Instant getDataDoacao() {
        return dataDoacao;
    }
}