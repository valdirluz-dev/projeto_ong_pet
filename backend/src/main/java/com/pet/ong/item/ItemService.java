package com.pet.ong.item;

import com.pet.ong.item.dto.ItemRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.pet.ong.doacao.ItemDoacaoRepository;

import java.util.List;
import java.util.UUID;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final ItemDoacaoRepository itemDoacaoRepository;

    public ItemService(ItemRepository itemRepository, ItemDoacaoRepository itemDoacaoRepository) {
        this.itemRepository = itemRepository;
        this.itemDoacaoRepository = itemDoacaoRepository;
    }

    @Transactional
    public Item cadastrar(ItemRequest request) {
        Item item = new Item();
        preencherItem(item, request);
        return enriquecer(itemRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<Item> listar(boolean incluirInativos) {
        List<Item> items = incluirInativos
                ? itemRepository.findAllByOrderByNomeAsc()
                : itemRepository.findByAtivoTrueOrderByNomeAsc();
        return items.stream().map(this::enriquecer).toList();
    }

    @Transactional(readOnly = true)
    public Item buscar(UUID id, boolean incluirInativos) {
        Item item = (incluirInativos
                ? itemRepository.findById(id)
                : itemRepository.findByIdAndAtivoTrue(id))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item não encontrado"));
        return enriquecer(item);
    }

    @Transactional
    public Item atualizar(UUID id, ItemRequest request) {
        Item item = buscar(id, true);
        preencherItem(item, request);
        return enriquecer(itemRepository.saveAndFlush(item));
    }

    @Transactional
    public void desativar(UUID id) {
        Item item = buscar(id, false);
        item.setAtivo(false);
        itemRepository.save(item);
    }

    private void preencherItem(Item item, ItemRequest request) {
        item.setNome(request.nome());
        item.setCategoria(request.categoria());
        item.setQuantidadeNecessaria(request.quantidadeNecessaria());
        item.setUnidadeMedida(request.unidadeMedida());
        if (request.ativo() != null) {
            item.setAtivo(request.ativo());
        }
    }

    private Item enriquecer(Item item) {
        item.setQuantidadeArrecadada(itemDoacaoRepository.totalDoadoPorItem(item.getId()));
        return item;
    }
}
