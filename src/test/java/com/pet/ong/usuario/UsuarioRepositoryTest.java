package com.pet.ong.usuario;

import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class UsuarioRepositoryTest {

    @Autowired
    private UsuarioRepository usuarioRepository;

    private Usuario criarUsuario() {
        Usuario usuario = new Usuario();

        usuario.setNome("Maria Silva");
        usuario.setEmail("maria@email.com");
        usuario.setSenhaHash("hash-teste");
        usuario.setPerfil(PerfilUsuario.APOIADOR);

        return usuario;
    }

    @Test
    void deveSalvarEBuscarUsuarioPorEmail() {
        Usuario usuario = criarUsuario();

        usuarioRepository.save(usuario);

        Optional<Usuario> resultado =
                usuarioRepository.findByEmail("maria@email.com");

        assertTrue(resultado.isPresent());
        assertEquals("Maria Silva", resultado.get().getNome());
        assertEquals("maria@email.com", resultado.get().getEmail());
    }

    @Test
    void deveRetornarTrueQuandoEmailExistir() {
        usuarioRepository.save(criarUsuario());

        boolean existe = usuarioRepository.existsByEmail("maria@email.com");

        assertTrue(existe);
    }

    @Test
    void deveRetornarFalseQuandoEmailNaoExistir() {
        boolean existe = usuarioRepository.existsByEmail("inexistente@email.com");

        assertFalse(existe);
    }

    @Test
    void deveRetornarOptionalVazioQuandoUsuarioNaoEncontrado() {
        Optional<Usuario> resultado =
                usuarioRepository.findByEmail("inexistente@email.com");

        assertTrue(resultado.isEmpty());
    }
}
