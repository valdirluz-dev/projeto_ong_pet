package com.pet.ong.adocao;

import com.pet.ong.adocao.dto.AdocaoResponse;
import com.pet.ong.adocao.dto.ReprovarAdocaoRequest;
import com.pet.ong.adocao.dto.SolicitarAdocaoRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/v1/adocoes")
public class AdocaoController {

    private final AdocaoService adocaoService;

    public AdocaoController(AdocaoService adocaoService) {
        this.adocaoService = adocaoService;
    }

    @PostMapping
    @PreAuthorize("hasRole('APOIADOR')")
    public ResponseEntity<AdocaoResponse> solicitar(
            @Valid @RequestBody SolicitarAdocaoRequest request,
            Authentication authentication
    ) {
        AdocaoResponse response = adocaoService.solicitar(
                request.animalId(),
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('APOIADOR', 'GESTOR_ONG')")
    public ResponseEntity<java.util.List<AdocaoResponse>> listar(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                adocaoService.listar(authentication.getName()));
    }

    @PatchMapping("/{id}/aprovar")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public ResponseEntity<AdocaoResponse> aprovar(
            @PathVariable UUID id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                adocaoService.aprovar(id, authentication.getName()));
    }

    @PatchMapping("/{id}/reprovar")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public ResponseEntity<AdocaoResponse> reprovar(
            @PathVariable UUID id,
            @Valid @RequestBody(required = false)
            ReprovarAdocaoRequest request,
            Authentication authentication
    ) {
        String motivo = request != null ? request.motivo() : null;

        return ResponseEntity.ok(
                adocaoService.reprovar(
                        id, motivo, authentication.getName()));
    }
}