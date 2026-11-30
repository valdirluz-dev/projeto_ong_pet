package com.pet.ong.config;

import com.pet.ong.usuario.Usuario;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long accessTokenExpiration;
    private final long refreshTokenExpiration;

    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.access-token-expiration}") long accessTokenExpiration,
            @Value("${jwt.refresh-token-expiration}") long refreshTokenExpiration
    ) {
        byte[] keyBytes = Base64.getDecoder().decode(secret);
        this.secretKey = Keys.hmacShaKeyFor(keyBytes);
        this.accessTokenExpiration = accessTokenExpiration;
        this.refreshTokenExpiration = refreshTokenExpiration;
    }

    public String gerarAccessToken(Usuario usuario) {
        Date agora = new Date();

        return Jwts.builder()
                .subject(usuario.getEmail())
                .claim("perfil", usuario.getPerfil().name())
                .claim("tipo", "access")
                .issuedAt(agora)
                .expiration(new Date(agora.getTime() + accessTokenExpiration))
                .signWith(secretKey)
                .compact();
    }

    public String gerarRefreshToken(Usuario usuario) {
        Date agora = new Date();

        return Jwts.builder()
                .subject(usuario.getEmail())
                .claim("perfil", usuario.getPerfil().name())
                .claim("tipo", "refresh")
                .issuedAt(agora)
                .expiration(new Date(agora.getTime() + refreshTokenExpiration))
                .signWith(secretKey)
                .compact();
    }
}