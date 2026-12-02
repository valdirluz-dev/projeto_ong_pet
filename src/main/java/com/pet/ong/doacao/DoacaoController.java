
package com.pet.ong.doacao;

import com.pet.ong.doacao.dto.DoacaoStatusResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/doacoes")
public class DoacaoController {

    private final DoacaoService doacaoService;

    public DoacaoController(DoacaoService doacaoService) {
        this.doacaoService = doacaoService;
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public DoacaoStatusResponse atualizarStatus(
            @PathVariable UUID id,
            @Valid @RequestBody AtualizarStatusRequest request) {

        Doacao doacao = doacaoService.atualizarStatus(
                id,
                request.status()
        );

        return new DoacaoStatusResponse(
                doacao.getId(),
                doacao.getStatus(),
                doacao.getDataDoacao()
        );
    }

    public record AtualizarStatusRequest(
            @NotNull(message = "O status da doação é obrigatório")
            StatusDoacao status
    ) {
    }
}