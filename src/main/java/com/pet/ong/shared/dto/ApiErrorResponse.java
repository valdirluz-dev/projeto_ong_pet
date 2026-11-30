package com.pet.ong.shared.dto;

import java.time.Instant;
import java.util.List;

public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        List<CampoInvalido> erros
) {
    public record CampoInvalido(String campo, String mensagem) {}
}
