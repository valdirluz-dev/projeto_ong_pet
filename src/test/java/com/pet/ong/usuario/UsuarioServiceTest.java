
package com.pet.ong.usuario;

import com.pet.ong.usuario.dto.CadastroUsuarioRequest;
import com.pet.ong.usuario.dto.UsuarioResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private UsuarioService usuarioService;

    private static final String CODIGO_CONVITE = "convite-secreto-teste";

    @BeforeEach
    void setUp() {
        usuarioService = new UsuarioService(
                usuarioRepository,
                passwordEncoder,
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
}
