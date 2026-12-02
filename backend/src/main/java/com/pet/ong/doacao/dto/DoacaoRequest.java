package com.pet.ong.doacao.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record DoacaoRequest(
    @NotEmpty List<@Valid ItemRequest> itens
) {
    public record ItemRequest(
        @NotNull UUID itemId,
        @NotNull @DecimalMin(value = "0.01") BigDecimal quantidade
    ) {}
}
