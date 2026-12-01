package com.pet.ong.fichamedica;

import com.pet.ong.fichamedica.dto.FichaMedicaRequest;
import com.pet.ong.fichamedica.dto.FichaMedicaResponse;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.core.io.Resource;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/v1/animais/{animalId}/fichas-medicas")
@PreAuthorize("hasRole('GESTOR_ONG')")
public class FichaMedicaController {

    private final FichaMedicaService fichaMedicaService;

    public FichaMedicaController(FichaMedicaService fichaMedicaService) {
        this.fichaMedicaService = fichaMedicaService;
    }

    /**
     * multipart/form-data com:
     *  - "dados": JSON (application/json) com os campos da ficha
     *  - "fotos": de 0 a 5 arquivos de imagem (repetir a parte "fotos")
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FichaMedicaResponse> cadastrar(
            @PathVariable UUID animalId,
            @Valid @RequestPart("dados") FichaMedicaRequest dados,
            @RequestPart(value = "fotos", required = false) List<MultipartFile> fotos,
            Authentication authentication
    ) {
        FichaMedicaResponse response =
                fichaMedicaService.cadastrar(animalId, dados, fotos, authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{fichaId}/fotos/{fotoId}")
    public ResponseEntity<Resource> baixarFoto(
            @PathVariable UUID animalId,
            @PathVariable UUID fichaId,
            @PathVariable UUID fotoId
    ) {
        FichaMedicaService.FotoArquivo foto = fichaMedicaService.buscarFoto(animalId, fichaId, fotoId);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(foto.contentType()))
                .cacheControl(CacheControl.noStore())
                .body(foto.recurso());
    }
}
