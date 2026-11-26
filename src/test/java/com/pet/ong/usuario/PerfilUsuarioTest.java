package com.pet.ong.usuario;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PerfilUsuarioTest {

    @Test
    void devePossuirTodosOsPerfisPermitidos() {
        PerfilUsuario[] perfisEsperados = {
                PerfilUsuario.GESTOR_ONG,
                PerfilUsuario.APOIADOR
        };

        assertArrayEquals(perfisEsperados, PerfilUsuario.values());
    }

    @Test
    void deveConverterNomeParaPerfilCorretamente() {
        assertEquals(
                PerfilUsuario.GESTOR_ONG,
                PerfilUsuario.valueOf("GESTOR_ONG")
        );

        assertEquals(
                PerfilUsuario.APOIADOR,
                PerfilUsuario.valueOf("APOIADOR")
        );
    }

    @Test
    void devePossuirApenasDoisPerfis() {
        assertEquals(2, PerfilUsuario.values().length);
    }
}