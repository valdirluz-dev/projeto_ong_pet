package com.pet.ong.item;

import com.pet.ong.item.dto.ItemRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ItemService {

    private final ItemRepository itemRepository;

    public ItemService(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    @Transactional
    public Item cadastrar(ItemRequest request) {
        Item item = new Item();
        preencherItem(item, request);
        return itemRepository.save(item);
    }

    public List<Item> listar() {
        return itemRepository.findByAtivoTrueOrderByNomeAsc();
    }

    public Item buscar(UUID id) {
        return itemRepository.findByIdAndAtivoTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item não encontrado"));
    }

    @Transactional
    public Item atualizar(UUID id, ItemRequest request) {
        Item item = buscar(id);
        preencherItem(item, request);
        return itemRepository.saveAndFlush(item);
    }

    @Transactional
    public void desativar(UUID id) {
        Item item = buscar(id);
        item.setAtivo(false);
        itemRepository.save(item);
    }

    private void preencherItem(Item item, ItemRequest request) {
        item.setNome(request.nome());
        item.setCategoria(request.categoria());
        item.setQuantidadeNecessaria(request.quantidadeNecessaria());
        item.setUnidadeMedida(request.unidadeMedida());
    }
}
