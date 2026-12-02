package com.pet.ong.item;

import com.pet.ong.item.dto.ItemRequest;
import com.pet.ong.doacao.ItemDoacaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ItemServiceTest {

    @Mock
    private ItemRepository repository;
    @Mock
    private ItemDoacaoRepository itemDoacaoRepository;
    private ItemService service;
    private final UUID id = UUID.randomUUID();

    @BeforeEach
    void preparar() {
        service = new ItemService(repository, itemDoacaoRepository);
    }

    @Test
    void deveCadastrarItem() {
        when(repository.save(any(Item.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
        Item item = service.cadastrar(new ItemRequest("Ração", "Alimentação", new BigDecimal("10"), "kg"));
        assertEquals("Ração", item.getNome());
        assertEquals(new BigDecimal("10"), item.getQuantidadeNecessaria());
        assertTrue(item.isAtivo());
    }

    @Test
    void deveListarItensAtivos() {
        List<Item> itens = List.of(new Item());
        when(repository.findByAtivoTrueOrderByNomeAsc()).thenReturn(itens);
        assertEquals(itens, service.listar(false));
    }

    @Test
    void deveBuscarItem() {
        Item item = new Item();
        when(repository.findByIdAndAtivoTrue(id)).thenReturn(Optional.of(item));
        assertSame(item, service.buscar(id, false));
    }

    @Test
    void deveAtualizarItem() {
        Item item = new Item();
        when(repository.findById(id)).thenReturn(Optional.of(item));
        when(repository.saveAndFlush(item)).thenReturn(item);
        Item atualizado = service.atualizar(id,
                new ItemRequest("Areia", "Higiene", new BigDecimal("5"), "kg"));
        assertEquals("Areia", atualizado.getNome());
        assertEquals(new BigDecimal("5"), atualizado.getQuantidadeNecessaria());
    }

    @Test
    void deveDesativarSemExcluirItem() {
        Item item = new Item();
        when(repository.findByIdAndAtivoTrue(id)).thenReturn(Optional.of(item));
        service.desativar(id);
        assertFalse(item.isAtivo());
        verify(repository).save(item);
        verify(repository, never()).delete(any(Item.class));
    }

    @Test
    void deveRetornar404QuandoItemNaoExiste() {
        when(repository.findByIdAndAtivoTrue(id)).thenReturn(Optional.empty());
        ResponseStatusException erro = assertThrows(
                ResponseStatusException.class, () -> service.buscar(id, false));
        assertEquals(HttpStatus.NOT_FOUND, erro.getStatusCode());
    }
}
