package com.pet.ong.adocao.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record SolicitarAdocaoRequest(
        @NotNull UUID animalId
) {}
