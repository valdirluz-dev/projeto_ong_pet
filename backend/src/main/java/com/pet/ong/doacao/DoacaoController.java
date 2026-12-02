package com.pet.ong.doacao;

import com.pet.ong.doacao.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/v1/doacoes")
public class DoacaoController {
    private final DoacaoService service;

    public DoacaoController(DoacaoService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasRole('APOIADOR')")
    public ResponseEntity<DoacaoResponse> registrar(
        @Valid @RequestBody DoacaoRequest request, Authentication auth
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(service.registrar(request, auth.getName()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('APOIADOR', 'GESTOR_ONG')")
    public ResponseEntity<List<DoacaoResponse>> listar(Authentication auth) {
        return ResponseEntity.ok(service.listar(auth.getName()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('APOIADOR', 'GESTOR_ONG')")
    public ResponseEntity<DoacaoResponse> buscar(
        @PathVariable UUID id, Authentication auth
    ) {
        return ResponseEntity.ok(service.buscar(id, auth.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public ResponseEntity<DoacaoResponse> atualizarStatus(
        @PathVariable UUID id, @Valid @RequestBody StatusDoacaoRequest request
    ) {
        return ResponseEntity.ok(service.atualizarStatus(id, request.status()));
    }

    @GetMapping("/{id}/historico")
    @PreAuthorize("hasAnyRole('APOIADOR', 'GESTOR_ONG')")
    public ResponseEntity<List<HistoricoStatusDoacaoResponse>> consultarHistorico(
        @PathVariable UUID id, Authentication auth
    ) {
        return ResponseEntity.ok(service.consultarHistorico(id, auth.getName()));
    }
}
