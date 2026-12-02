package com.pet.ong.item;

import com.pet.ong.item.dto.ItemRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/v1/itens")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public Item cadastrar(@Valid @RequestBody ItemRequest request) {
        return itemService.cadastrar(request);
    }

    @GetMapping
    public List<Item> listar() {
        return itemService.listar();
    }

    @GetMapping("/{id}")
    public Item buscar(@PathVariable UUID id) {
        return itemService.buscar(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public Item atualizar(@PathVariable UUID id, @Valid @RequestBody ItemRequest request) {
        return itemService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('GESTOR_ONG')")
    public void desativar(@PathVariable UUID id) {
        itemService.desativar(id);
    }
}
