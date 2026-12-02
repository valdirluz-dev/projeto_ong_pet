package com.pet.ong.usuario;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class UsuarioTest {

    @Test
    void deveDefinirERecuperarDadosDoUsuario() {
        Usuario usuario = new Usuario();

        UUID id = UUID.randomUUID();

        usuario.setId(id);
        usuario.setNome("Maria Silva");
        usuario.setEmail("maria@email.com");
        usuario.setSenhaHash("$2a$hash-exemplo");
        usuario.setPerfil(PerfilUsuario.APOIADOR);

        assertEquals(id, usuario.getId());
        assertEquals("Maria Silva", usuario.getNome());
        assertEquals("maria@email.com", usuario.getEmail());
        assertEquals("$2a$hash-exemplo", usuario.getSenhaHash());
        assertEquals(PerfilUsuario.APOIADOR, usuario.getPerfil());
    }

    @Test
    void deveInicializarDatasAoCriarUsuario() {
        Usuario usuario = new Usuario();

        usuario.prePersist();

        assertNotNull(usuario.getCreatedAt());
        assertNotNull(usuario.getUpdatedAt());

        assertEquals(
                usuario.getCreatedAt(),
                usuario.getUpdatedAt()
        );
    }

    @Test
    void devePreservarDataCriacaoAoAtualizarUsuario() {
        Usuario usuario = new Usuario();

        usuario.prePersist();

        Instant dataCriacaoOriginal = usuario.getCreatedAt();

        usuario.setNome("Maria Silva Atualizada");

        usuario.preUpdate();

        assertEquals(dataCriacaoOriginal, usuario.getCreatedAt());
        assertNotNull(usuario.getUpdatedAt());
    }
}
