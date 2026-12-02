package com.pet.ong.adocao;

import com.pet.ong.adocao.dto.AdocaoResponse;
import com.pet.ong.animal.Animal;
import com.pet.ong.animal.AnimalRepository;
import com.pet.ong.animal.StatusAnimal;
import com.pet.ong.shared.exception.ConflitoNegocioException;
import com.pet.ong.shared.exception.RecursoNaoEncontradoException;
import com.pet.ong.usuario.PerfilUsuario;
import com.pet.ong.usuario.Usuario;
import com.pet.ong.usuario.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdocaoServiceTest {

    private static final String EMAIL_GESTOR = "gestor@ong.org";

    @Mock private AdocaoRepository adocaoRepository;
    @Mock private AnimalRepository animalRepository;
    @Mock private UsuarioRepository usuarioRepository;

    private AdocaoService service;
    private Usuario gestor;
    private Usuario adotante;
    private Animal animal;
    private final UUID animalId = UUID.randomUUID();
    private final UUID adocaoId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        service = new AdocaoService(adocaoRepository, animalRepository, usuarioRepository);

        gestor = mock(Usuario.class);
        lenient().when(gestor.getPerfil()).thenReturn(PerfilUsuario.GESTOR_ONG);
        lenient().when(usuarioRepository.findByEmail(EMAIL_GESTOR)).thenReturn(Optional.of(gestor));

        adotante = mock(Usuario.class);

        animal = new Animal();
        animal.setId(animalId);
        animal.setNome("Rex");
        animal.setStatus(StatusAnimal.EM_PROCESSO);
    }

    private Adocao pendente() {
        Adocao adocao = new Adocao(adotante, animal);
        when(adocaoRepository.findWithLockById(adocaoId)).thenReturn(Optional.of(adocao));
        lenient().when(animalRepository.findWithLockById(animalId)).thenReturn(Optional.of(animal));
        return adocao;
    }

    @Test
    void aprovarMarcaAdocaoComoAprovadaEAnimalComoAdotado() {
        Adocao adocao = pendente();

        AdocaoResponse resposta = service.aprovar(adocaoId, EMAIL_GESTOR);

        assertEquals(StatusAdocao.APROVADA, adocao.getStatus());
        assertEquals(StatusAdocao.APROVADA, resposta.status());
        assertEquals(StatusAnimal.ADOTADO, animal.getStatus());
        assertNotNull(adocao.getDataDecisao());
        assertSame(gestor, adocao.getDecididoPor());
    }

    @Test
    void aprovarFalhaQuandoAnimalJaFoiAdotado() {
        Adocao adocao = pendente();
        animal.setStatus(StatusAnimal.ADOTADO);

        assertThrows(ConflitoNegocioException.class, () -> service.aprovar(adocaoId, EMAIL_GESTOR));
        assertEquals(StatusAdocao.PENDENTE, adocao.getStatus());
    }

    @Test
    void aprovarFalhaQuandoSolicitacaoJaFoiDecidida() {
        Adocao adocao = pendente();
        adocao.reprovar(gestor, null);

        assertThrows(ConflitoNegocioException.class, () -> service.aprovar(adocaoId, EMAIL_GESTOR));
    }

    @Test
    void reprovarGuardaMotivoELiberaAnimalSemOutrasPendencias() {
        Adocao adocao = pendente();
        when(adocaoRepository.existsByAnimalIdAndStatus(animalId, StatusAdocao.PENDENTE)).thenReturn(false);

        AdocaoResponse resposta = service.reprovar(adocaoId, "  Sem estrutura adequada  ", EMAIL_GESTOR);

        assertEquals(StatusAdocao.REPROVADA, adocao.getStatus());
        assertEquals("Sem estrutura adequada", resposta.motivoReprovacao());
        assertEquals(StatusAnimal.DISPONIVEL, animal.getStatus());
    }

    @Test
    void reprovarMantemAnimalEmProcessoQuandoHaOutraPendencia() {
        pendente();
        when(adocaoRepository.existsByAnimalIdAndStatus(animalId, StatusAdocao.PENDENTE)).thenReturn(true);

        service.reprovar(adocaoId, null, EMAIL_GESTOR);

        assertEquals(StatusAnimal.EM_PROCESSO, animal.getStatus());
    }

    @Test
    void reprovarSemMotivoGuardaNulo() {
        Adocao adocao = pendente();

        service.reprovar(adocaoId, "   ", EMAIL_GESTOR);

        assertNull(adocao.getMotivoReprovacao());
    }

    @Test
    void falhaQuandoSolicitacaoNaoExiste() {
        when(adocaoRepository.findWithLockById(adocaoId)).thenReturn(Optional.empty());

        assertThrows(RecursoNaoEncontradoException.class, () -> service.aprovar(adocaoId, EMAIL_GESTOR));
        assertThrows(RecursoNaoEncontradoException.class, () -> service.reprovar(adocaoId, null, EMAIL_GESTOR));
    }

    @Test
    void apoiadorNaoPodeDecidir() {
        Usuario apoiador = mock(Usuario.class);
        when(apoiador.getPerfil()).thenReturn(PerfilUsuario.APOIADOR);
        when(usuarioRepository.findByEmail("apoiador@email.com")).thenReturn(Optional.of(apoiador));

        assertThrows(AccessDeniedException.class, () -> service.aprovar(adocaoId, "apoiador@email.com"));
        verifyNoInteractions(adocaoRepository);
    }
}
