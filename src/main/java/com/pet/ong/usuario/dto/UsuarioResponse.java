package com.pet.ong.usuario.dto;

import com.pet.ong.usuario.PerfilUsuario;
import java.util.UUID;

public class UsuarioResponse {

    private UUID id;
    private String nome;
    private String email;
    private PerfilUsuario perfil;

    public UsuarioResponse() {
    }

    public UsuarioResponse(
            UUID id,
            String nome,
            String email,
            PerfilUsuario perfil
    ) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.perfil = perfil;
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public PerfilUsuario getPerfil() {
        return perfil;
    }
}