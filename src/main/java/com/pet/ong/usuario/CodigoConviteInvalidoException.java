package com.pet.ong.usuario;

public class CodigoConviteInvalidoException extends RuntimeException {

    public CodigoConviteInvalidoException() {
        super("Código de convite inválido.");
    }
}