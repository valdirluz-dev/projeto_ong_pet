package com.pet.ong.animal;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/v1/animais")
public class AnimalController {

    private final AnimalService animalService;

    public AnimalController(AnimalService animalService) {
        this.animalService = animalService;
    }

    @PostMapping
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public ResponseEntity<Animal> cadastrar(@RequestBody Animal animal) {
        Animal novoAnimal = animalService.cadastrar(animal);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoAnimal);
    }

    @GetMapping
    public ResponseEntity<Page<Animal>> listarDisponiveis(
            @RequestParam(required = false) PorteAnimal porte,
            @RequestParam(required = false) String especie,
            @RequestParam(required = false) Integer idadeMin,
            @RequestParam(required = false) Integer idadeMax,
            @PageableDefault(
                    size = 12,
                    sort = "createdAt",
                    direction = Sort.Direction.DESC
            ) Pageable pageable
    ) {
        return ResponseEntity.ok(
                animalService.listarDisponiveis(
                        porte, especie, idadeMin, idadeMax, pageable
                )
        );
    }
    @GetMapping("/{id}")
    public ResponseEntity<Animal> buscarPorId(@PathVariable UUID id) {
        return ResponseEntity.ok(animalService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public ResponseEntity<Animal> atualizar(
            @PathVariable UUID id,
            @RequestBody Animal dados
    ) {
        return ResponseEntity.ok(animalService.atualizar(id, dados));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public ResponseEntity<Animal> alterarStatus(
            @PathVariable UUID id,
            @RequestBody StatusAnimal status
    ) {
        return ResponseEntity.ok(animalService.alterarStatus(id, status));
    }
}
