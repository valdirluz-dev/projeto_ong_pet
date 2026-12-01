package com.pet.ong.adocao.dto;

import jakarta.validation.constraints.Size;

public record ReprovarAdocaoRequest(
        @Size(max = 500, message = "O motivo deve ter no máximo 500 caracteres")
        String motivo
) {
}
