package com.pet.ong.adocao.dto;

import com.pet.ong.adocao.Adocao;
import com.pet.ong.adocao.StatusAdocao;
import com.pet.ong.animal.Animal;
import com.pet.ong.animal.PorteAnimal;
import com.pet.ong.animal.StatusAnimal;
import com.pet.ong.usuario.PerfilUsuario;
import com.pet.ong.usuario.Usuario;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AdocaoResponse(
        UUID id,
        UUID adotanteId,
        String adotanteNome,
        UUID animalId,
        String animalNome,
        StatusAdocao status,
        Instant dataSolicitacao,
        Instant dataDecisao,
        UUID decididoPorId,
        String motivoReprovacao,
        UsuarioResumo adotante,
        AnimalResumo animal
) {
    public record UsuarioResumo(UUID id, String nome, String email, PerfilUsuario perfil) {}

    public record AnimalResumo(
            UUID id,
            String nome,
            String especie,
            String raca,
            PorteAnimal porte,
            StatusAnimal status,
            String fotoPrincipal
    ) {}

    public static AdocaoResponse de(Adocao adocao) {
        Usuario adotante = adocao.getAdotante();
        Animal animal = adocao.getAnimal();
        return new AdocaoResponse(
                adocao.getId(),
                adotante.getId(),
                adotante.getNome(),
                animal.getId(),
                animal.getNome(),
                adocao.getStatus(),
                adocao.getDataSolicitacao(),
                adocao.getDataDecisao(),
                adocao.getDecididoPor() != null ? adocao.getDecididoPor().getId() : null,
                adocao.getMotivoReprovacao(),
                new UsuarioResumo(
                        adotante.getId(),
                        adotante.getNome(),
                        adotante.getEmail(),
                        adotante.getPerfil()
                ),
                new AnimalResumo(
                        animal.getId(),
                        animal.getNome(),
                        animal.getEspecie(),
                        animal.getRaca(),
                        animal.getPorte(),
                        animal.getStatus(),
                        fotoPrincipal(animal.getFotos())
                )
        );
    }

    private static String fotoPrincipal(String fotosJson) {
        if (fotosJson == null || fotosJson.isBlank()) {
            return null;
        }
        try {
            List<String> fotos = new ObjectMapper().readValue(
                    fotosJson,
                    new TypeReference<>() {}
            );
            return fotos.isEmpty() ? null : fotos.get(0);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("O campo de fotos do animal contém JSON inválido.", e);
        }
    }
}
