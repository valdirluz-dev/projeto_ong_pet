package com.pet.ong.usuario.dto;

public class RefreshTokenResponse {

    private String accessToken;

    public RefreshTokenResponse() {
    }

    public RefreshTokenResponse(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getAccessToken() {
        return accessToken;
    }
}
