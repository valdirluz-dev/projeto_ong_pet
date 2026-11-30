
package com.pet.ong.usuario;

import com.pet.ong.usuario.dto.CadastroUsuarioRequest;
import com.pet.ong.usuario.dto.UsuarioResponse;
import com.pet.ong.usuario.exception.CodigoConviteInvalidoException;
import com.pet.ong.usuario.exception.CodigoConviteObrigatorioException;
import com.pet.ong.usuario.exception.EmailJaCadastradoException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.pet.ong.config.JwtService;
import com.pet.ong.usuario.dto.LoginRequest;
import com.pet.ong.usuario.dto.LoginResponse;
import com.pet.ong.usuario.exception.CredenciaisInvalidasException;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    private UsuarioService usuarioService;

    private static final String CODIGO_CONVITE = "convite-secreto-teste";

    @BeforeEach
    void setUp() {
        usuarioService = new UsuarioService(
                usuarioRepository,
                passwordEncoder,
                jwtService,
                CODIGO_CONVITE
        );
    }

    // 1. Cadastro de apoiador com sucesso

    @Test
    void deveCadastrarApoiadorComSucesso() {

        CadastroUsuarioRequest request = criarRequest(
                "Maria Silva",
                "Maria@Email.com",
                "Senha123!",
                PerfilUsuario.APOIADOR,
                null
        );

        when(usuarioRepository.existsByEmail("maria@email.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Senha123!"))
                .thenReturn("hash-senha");

        when(usuarioRepository.save(any(Usuario.class)))
                .thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResponse response = usuarioService.cadastrar(request);

        assertNotNull(response);

        ArgumentCaptor<Usuario> captor =
                ArgumentCaptor.forClass(Usuario.class);

        verify(usuarioRepository).save(captor.capture());

        Usuario usuarioSalvo = captor.getValue();

        assertEquals("Maria Silva", usuarioSalvo.getNome());
        assertEquals("maria@email.com", usuarioSalvo.getEmail());
        assertEquals("hash-senha", usuarioSalvo.getSenhaHash());
        assertEquals(PerfilUsuario.APOIADOR, usuarioSalvo.getPerfil());

        verify(passwordEncoder).encode("Senha123!");
    }

    // 2. Cadastro de gestor com convite válido

    @Test
    void deveCadastrarGestorComConviteValido() {

        CadastroUsuarioRequest request = criarRequest(
                "João Gestor",
                "gestor@email.com",
                "Senha123!",
                PerfilUsuario.GESTOR_ONG,
                CODIGO_CONVITE
        );

        when(usuarioRepository.existsByEmail("gestor@email.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Senha123!"))
                .thenReturn("hash-gestor");

        when(usuarioRepository.save(any(Usuario.class)))
                .thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResponse response = usuarioService.cadastrar(request);

        assertNotNull(response);

        ArgumentCaptor<Usuario> captor =
                ArgumentCaptor.forClass(Usuario.class);

        verify(usuarioRepository).save(captor.capture());

        assertEquals(
                PerfilUsuario.GESTOR_ONG,
                captor.getValue().getPerfil()
        );
    }

    // 3. E-mail duplicado

    @Test
    void deveRejeitarEmailDuplicado() {

        CadastroUsuarioRequest request = criarRequest(
                "Maria Silva",
                "maria@email.com",
                "Senha123!",
                PerfilUsuario.APOIADOR,
                null
        );

        when(usuarioRepository.existsByEmail("maria@email.com"))
                .thenReturn(true);

        assertThrows(
                EmailJaCadastradoException.class,
                () -> usuarioService.cadastrar(request)
        );

        verify(usuarioRepository, never()).save(any());
        verify(passwordEncoder, never()).encode(anyString());
    }

    // 4. Gestor sem código de convite

    @Test
    void deveRejeitarGestorSemCodigoConvite() {

        CadastroUsuarioRequest request = criarRequest(
                "João Gestor",
                "gestor@email.com",
                "Senha123!",
                PerfilUsuario.GESTOR_ONG,
                null
        );

        when(usuarioRepository.existsByEmail("gestor@email.com"))
                .thenReturn(false);

        assertThrows(
                CodigoConviteObrigatorioException.class,
                () -> usuarioService.cadastrar(request)
        );

        verify(usuarioRepository, never()).save(any());
        verify(passwordEncoder, never()).encode(anyString());
    }

    // 5. Gestor com código incorreto

    @Test
    void deveRejeitarGestorComCodigoConviteInvalido() {

        CadastroUsuarioRequest request = criarRequest(
                "João Gestor",
                "gestor@email.com",
                "Senha123!",
                PerfilUsuario.GESTOR_ONG,
                "codigo-errado"
        );

        when(usuarioRepository.existsByEmail("gestor@email.com"))
                .thenReturn(false);

        assertThrows(
                CodigoConviteInvalidoException.class,
                () -> usuarioService.cadastrar(request)
        );

        verify(usuarioRepository, never()).save(any());
        verify(passwordEncoder, never()).encode(anyString());
    }

    // 6. E-mail normalizado (espaços e letras maiúsculas)

    @Test
    void deveNormalizarEmailAntesDeConsultarRepositorio() {

        CadastroUsuarioRequest request = criarRequest(
                "Maria Silva",
                "  MARIA@EMAIL.COM  ",
                "Senha123!",
                PerfilUsuario.APOIADOR,
                null
        );

        when(usuarioRepository.existsByEmail("maria@email.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Senha123!"))
                .thenReturn("hash-senha");

        when(usuarioRepository.save(any(Usuario.class)))
                .thenAnswer(invocacao -> invocacao.getArgument(0));

        usuarioService.cadastrar(request);

        ArgumentCaptor<Usuario> captor =
                ArgumentCaptor.forClass(Usuario.class);

        verify(usuarioRepository).save(captor.capture());

        assertEquals(
                "maria@email.com",
                captor.getValue().getEmail()
        );

        verify(usuarioRepository).existsByEmail("maria@email.com");
    }

    // 7. Perfil nulo

    @Test
    void deveRejeitarPerfilNulo() {

        CadastroUsuarioRequest request = criarRequest(
                "Maria Silva",
                "maria@email.com",
                "Senha123!",
                null,
                null
        );

        when(usuarioRepository.existsByEmail("maria@email.com"))
                .thenReturn(false);

        assertThrows(
                IllegalArgumentException.class,
                () -> usuarioService.cadastrar(request)
        );

        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void deveRealizarLoginComSucesso() {

        Usuario usuario = criarUsuario(
                "Maria Silva",
                "maria@email.com",
                "hash-senha",
                PerfilUsuario.APOIADOR
        );

        LoginRequest request = new LoginRequest(
                "  MARIA@EMAIL.COM ",
                "Senha123!"
        );

        when(usuarioRepository.findByEmail("maria@email.com"))
                .thenReturn(Optional.of(usuario));

        when(passwordEncoder.matches("Senha123!", "hash-senha"))
                .thenReturn(true);

        when(jwtService.gerarAccessToken(usuario))
                .thenReturn("access-token-teste");

        when(jwtService.gerarRefreshToken(usuario))
                .thenReturn("refresh-token-teste");

        LoginResponse response = usuarioService.autenticar(request);

        assertNotNull(response);
        assertEquals("access-token-teste", response.getAccessToken());
        assertEquals("refresh-token-teste", response.getRefreshToken());
        assertEquals("Bearer", response.getTokenType());
        assertEquals(1800, response.getExpiresIn());

        assertNotNull(response.getUsuario());
        assertEquals("Maria Silva", response.getUsuario().getNome());
        assertEquals("maria@email.com", response.getUsuario().getEmail());
        assertEquals(PerfilUsuario.APOIADOR, response.getUsuario().getPerfil());

        verify(jwtService).gerarAccessToken(usuario);
        verify(jwtService).gerarRefreshToken(usuario);
    }

    @Test
    void deveRejeitarLoginComEmailInexistente() {

        LoginRequest request = new LoginRequest(
                "inexistente@email.com",
                "Senha123!"
        );

        when(usuarioRepository.findByEmail("inexistente@email.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                CredenciaisInvalidasException.class,
                () -> usuarioService.autenticar(request)
        );

        verify(passwordEncoder, never()).matches(anyString(), anyString());
        verify(jwtService, never()).gerarAccessToken(any());
        verify(jwtService, never()).gerarRefreshToken(any());
    }

    @Test
    void deveRejeitarLoginComSenhaIncorreta() {

        Usuario usuario = criarUsuario(
                "Maria Silva",
                "maria@email.com",
                "hash-senha",
                PerfilUsuario.APOIADOR
        );

        LoginRequest request = new LoginRequest(
                "maria@email.com",
                "senha-errada"
        );

        when(usuarioRepository.findByEmail("maria@email.com"))
                .thenReturn(Optional.of(usuario));

        when(passwordEncoder.matches("senha-errada", "hash-senha"))
                .thenReturn(false);

        assertThrows(
                CredenciaisInvalidasException.class,
                () -> usuarioService.autenticar(request)
        );

        verify(jwtService, never()).gerarAccessToken(any());
        verify(jwtService, never()).gerarRefreshToken(any());
    }



    // Método auxiliar para evitar repetição nos testes

    private CadastroUsuarioRequest criarRequest(
            String nome,
            String email,
            String senha,
            PerfilUsuario perfil,
            String codigoConvite
    ) {
        return new CadastroUsuarioRequest(
                nome,
                email,
                senha,
                perfil,
                codigoConvite
        );
    }

    private Usuario criarUsuario(
            String nome,
            String email,
            String senhaHash,
            PerfilUsuario perfil
    ) {
        Usuario usuario = new Usuario();
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setSenhaHash(senhaHash);
        usuario.setPerfil(perfil);
        return usuario;
    }
}
