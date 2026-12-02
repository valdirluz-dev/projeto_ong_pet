package com.pet.ong.fichamedica.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FichaMedicaRequest(

        @NotNull(message = "A data do atendimento é obrigatória")
        @PastOrPresent(message = "A data do atendimento não pode ser futura")
        LocalDate dataAtendimento,

        @Size(max = 150, message = "O nome do veterinário deve ter no máximo 150 caracteres")
        String veterinario,

        @DecimalMin(value = "0.01", message = "O peso deve ser maior que zero")
        @Digits(integer = 4, fraction = 2, message = "Peso inválido")
        BigDecimal pesoKg,

        boolean castrado,

        boolean vermifugado,

        @Size(max = 500, message = "O campo vacinas deve ter no máximo 500 caracteres")
        String vacinas,

        @NotBlank(message = "O diagnóstico é obrigatório")
        @Size(max = 2000, message = "O diagnóstico deve ter no máximo 2000 caracteres")
        String diagnostico,

        @Size(max = 2000, message = "O tratamento deve ter no máximo 2000 caracteres")
        String tratamento,

        @Size(max = 2000, message = "As observações devem ter no máximo 2000 caracteres")
        String observacoes
) {
}
