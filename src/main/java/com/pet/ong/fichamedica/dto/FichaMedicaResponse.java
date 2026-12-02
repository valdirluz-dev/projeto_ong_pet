package com.pet.ong.fichamedica.dto;

import com.pet.ong.fichamedica.FichaMedica;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record FichaMedicaResponse(
        UUID id,
        UUID animalId,
        LocalDate dataAtendimento,
        String veterinario,
        BigDecimal pesoKg,
        boolean castrado,
        boolean vermifugado,
        String vacinas,
        String diagnostico,
        String tratamento,
        String observacoes,
        List<FotoResponse> fotos,
        Instant createdAt
) {

    public record FotoResponse(UUID id, int ordem, String nomeOriginal, String contentType,
                               long tamanhoBytes, String url) {
    }

    public static FichaMedicaResponse de(FichaMedica ficha) {
        UUID animalId = ficha.getAnimal().getId();

        List<FotoResponse> fotos = ficha.getFotos().stream()
                .map(f -> new FotoResponse(
                        f.getId(),
                        f.getOrdem(),
                        f.getNomeOriginal(),
                        f.getContentType(),
                        f.getTamanhoBytes(),
                        "/v1/animais/" + animalId + "/fichas-medicas/" + ficha.getId()
                                + "/fotos/" + f.getId()))
                .toList();

        return new FichaMedicaResponse(
                ficha.getId(),
                animalId,
                ficha.getDataAtendimento(),
                ficha.getVeterinario(),
                ficha.getPesoKg(),
                ficha.isCastrado(),
                ficha.isVermifugado(),
                ficha.getVacinas(),
                ficha.getDiagnostico(),
                ficha.getTratamento(),
                ficha.getObservacoes(),
                fotos,
                ficha.getCreatedAt()
        );
    }
}
