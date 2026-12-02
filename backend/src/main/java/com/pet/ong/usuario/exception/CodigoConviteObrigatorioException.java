package com.pet.ong.usuario.exception;

public class CodigoConviteObrigatorioException extends RuntimeException {

    public CodigoConviteObrigatorioException() {
        super("O código de convite é obrigatório para o perfil GESTOR_ONG.");
    }
}