
package com.pet.ong.usuario;

import com.pet.ong.usuario.dto.CadastroUsuarioRequest;
import com.pet.ong.usuario.dto.UsuarioResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String codigoConviteGestor;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            @Value("${ongpet.gestor-invite-code:}") String codigoConviteGestor
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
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
