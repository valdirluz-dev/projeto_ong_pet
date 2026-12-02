package com.pet.ong.adocao;

import com.pet.ong.usuario.Usuario;
import com.pet.ong.usuario.UsuarioRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/adocoes")
public class AdocaoController {

    public record SolicitarRequest(@NotNull UUID animalId) {
    }

    public record Response(UUID id, UUID animalId, Adocao.Status status, Instant dataSolicitacao) {
        static Response de(Adocao a) {
            return new Response(a.getId(), a.getAnimalId(), a.getStatus(), a.getDataSolicitacao());
        }
    }

    private final AdocaoService adocaoService;
    private final UsuarioRepository usuarioRepository;

    public AdocaoController(AdocaoService adocaoService, UsuarioRepository usuarioRepository) {
        this.adocaoService = adocaoService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping
    public ResponseEntity<Response> solicitar(
            @Valid @RequestBody SolicitarRequest request,
            Authentication authentication) {

        UUID adotanteId = resolverUsuarioId(authentication);
        Adocao adocao = adocaoService.solicitar(adotanteId, request.animalId());
        return ResponseEntity.status(HttpStatus.CREATED).body(Response.de(adocao));
    }

    private UUID resolverUsuarioId(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario nao autenticado.");
        }
        String identificador = authentication.getName();
        try {
            return UUID.fromString(identificador);
        } catch (IllegalArgumentException e) {
            return usuarioRepository.findByEmail(identificador)
                    .map(Usuario::getId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED, "Usuario nao encontrado."));
        }
    }
}