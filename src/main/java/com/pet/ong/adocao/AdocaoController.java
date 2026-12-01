package com.pet.ong.adocao;

import com.pet.ong.adocao.dto.AdocaoResponse;
import com.pet.ong.adocao.dto.ReprovarAdocaoRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/v1/adocoes")
@PreAuthorize("hasRole('GESTOR_ONG')")
public class AdocaoController {

    private final AdocaoService adocaoService;

    public AdocaoController(AdocaoService adocaoService) {
        this.adocaoService = adocaoService;
    }

    @PatchMapping("/{id}/aprovar")
    public ResponseEntity<AdocaoResponse> aprovar(
            @PathVariable UUID id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(adocaoService.aprovar(id, authentication.getName()));
    }

    @PatchMapping("/{id}/reprovar")
    public ResponseEntity<AdocaoResponse> reprovar(
            @PathVariable UUID id,
            @Valid @RequestBody(required = false) ReprovarAdocaoRequest request,
            Authentication authentication
    ) {
        String motivo = request != null ? request.motivo() : null;
        return ResponseEntity.ok(adocaoService.reprovar(id, motivo, authentication.getName()));
    }
}
