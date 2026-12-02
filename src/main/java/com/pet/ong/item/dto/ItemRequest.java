package com.pet.ong.item.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ItemRequest(
        @NotBlank @Size(max = 150) String nome,
        @Size(max = 100) String categoria,
        @NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal quantidadeNecessaria,
        @NotBlank @Size(max = 20) String unidadeMedida
) {
}
