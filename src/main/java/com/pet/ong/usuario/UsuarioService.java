
package com.pet.ong.usuario;

import com.pet.ong.config.JwtService;
import com.pet.ong.usuario.dto.CadastroUsuarioRequest;
import com.pet.ong.usuario.dto.LoginResponse;
import com.pet.ong.usuario.dto.UsuarioResponse;
import com.pet.ong.usuario.exception.CodigoConviteInvalidoException;
import com.pet.ong.usuario.exception.CodigoConviteObrigatorioException;
import com.pet.ong.usuario.exception.EmailJaCadastradoException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.pet.ong.usuario.dto.RefreshTokenRequest;
import com.pet.ong.usuario.dto.RefreshTokenResponse;
import com.pet.ong.usuario.exception.RefreshTokenInvalidoException;

import com.pet.ong.usuario.dto.LoginRequest;
import com.pet.ong.usuario.exception.CredenciaisInvalidasException;

import java.util.Locale;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final String codigoConviteGestor;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${ongpet.gestor-invite-code:}") String codigoConviteGestor
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.codigoConviteGestor = codigoConviteGestor;
    }

    @Transactional
    public UsuarioResponse cadastrar(CadastroUsuarioRequest request) {

        // 1. Normaliza o e-mail
        String emailNormalizado = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        // 2. Verifica se o e-mail já está cadastrado
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            throw new EmailJaCadastradoException();
        }

        // 3. Valida o perfil e o código de convite
        validarPerfilEConvite(request);

        // 4. Criptografa a senha
        String senhaHash = passwordEncoder.encode(request.getSenha());

        // 5. Cria o usuário
        Usuario usuario = new Usuario();
        usuario.setNome(request.getNome().trim());
        usuario.setEmail(emailNormalizado);
        usuario.setSenhaHash(senhaHash);
        usuario.setPerfil(request.getPerfil());

        // 6. Persiste no banco
        Usuario usuarioSalvo = usuarioRepository.save(usuario);

        // 7. Converte para DTO de resposta
        return new UsuarioResponse(
                usuarioSalvo.getId(),
                usuarioSalvo.getNome(),
                usuarioSalvo.getEmail(),
                usuarioSalvo.getPerfil()
        );
    }

    @Transactional(readOnly = true)
    public LoginResponse autenticar(LoginRequest request) {
        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(CredenciaisInvalidasException::new);

        if (!passwordEncoder.matches(request.getSenha(), usuario.getSenhaHash())) {
            throw new CredenciaisInvalidasException();
        }

        String accessToken = jwtService.gerarAccessToken(usuario);
        String refreshToken = jwtService.gerarRefreshToken(usuario);

        UsuarioResponse usuarioResponse = new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getPerfil()
        );

        return new LoginResponse(
                accessToken,
                refreshToken,
                "Bearer",
                1800,
                usuarioResponse
        );
    }

    @Transactional(readOnly = true)
    public RefreshTokenResponse renovarAccessToken(RefreshTokenRequest request) {

        String refreshToken = request.getRefreshToken();

        // 1. Valida assinatura, expiração e tipo do token
        if (!jwtService.refreshTokenValido(refreshToken)) {
            throw new RefreshTokenInvalidoException();
        }

        // 2. Extrai o e-mail do usuário
        String email = jwtService.extrairEmail(refreshToken);

        // 3. Busca o usuário no banco
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(RefreshTokenInvalidoException::new);

        // 4. Gera somente um novo access token
        String novoAccessToken = jwtService.gerarAccessToken(usuario);

        // 5. Retorna o novo access token
        return new RefreshTokenResponse(novoAccessToken);
    }

    private void validarPerfilEConvite(CadastroUsuarioRequest request) {

        if (request.getPerfil() == null) {
            throw new IllegalArgumentException("O perfil é obrigatório.");
        }

        if (request.getPerfil() == PerfilUsuario.GESTOR_ONG) {

            String codigoInformado = request.getCodigoConvite();

            if (codigoInformado == null || codigoInformado.isBlank()) {
                throw new CodigoConviteObrigatorioException();
            }

            if (codigoConviteGestor == null
                    || codigoConviteGestor.isBlank()
                    || !codigoConviteGestor.equals(codigoInformado)) {
                throw new CodigoConviteInvalidoException();
            }
        }
    }
}
