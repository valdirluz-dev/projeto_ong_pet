
package com.pet.ong.usuario;

import com.pet.ong.usuario.dto.CadastroUsuarioRequest;
import com.pet.ong.usuario.dto.UsuarioResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.pet.ong.usuario.dto.LoginRequest;
import com.pet.ong.usuario.dto.LoginResponse;
import com.pet.ong.usuario.dto.RefreshTokenRequest;
import com.pet.ong.usuario.dto.RefreshTokenResponse;

@RestController
@RequestMapping("/v1/auth")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<UsuarioResponse> cadastrar(
            @Valid @RequestBody CadastroUsuarioRequest request
    ) {
        UsuarioResponse response = usuarioService.cadastrar(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        LoginResponse response = usuarioService.autenticar(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> renovarToken(
            @Valid @RequestBody RefreshTokenRequest request) {

        RefreshTokenResponse response = usuarioService.renovarAccessToken(request);

        return ResponseEntity.ok(response);
    }

}
