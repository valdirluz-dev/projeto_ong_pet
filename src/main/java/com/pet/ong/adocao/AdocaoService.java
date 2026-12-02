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
import com.pet.ong.usuario.exception.CredenciaisInvalidasException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AdocaoService {

    private final AdocaoRepository adocaoRepository;
    private final AnimalRepository animalRepository;
    private final UsuarioRepository usuarioRepository;

    public AdocaoService(
            AdocaoRepository adocaoRepository,
            AnimalRepository animalRepository,
            UsuarioRepository usuarioRepository
    ) {
        this.adocaoRepository = adocaoRepository;
        this.animalRepository = animalRepository;
        this.usuarioRepository = usuarioRepository;
    }


    @Transactional
    public AdocaoResponse solicitar(UUID animalId, String emailAdotante) {
        Usuario adotante = usuarioRepository.findByEmail(emailAdotante)
                .orElseThrow(CredenciaisInvalidasException::new);

        if (adotante.getPerfil() != PerfilUsuario.APOIADOR) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Apenas apoiadores podem solicitar adoção.");
        }

        Animal animal = animalRepository.findWithLockById(animalId)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Animal não encontrado."));

        if (animal.getStatus() != StatusAnimal.DISPONIVEL) {
            throw new ConflitoNegocioException(
                    "Este animal não está disponível para adoção.");
        }

        animal.setStatus(StatusAnimal.EM_PROCESSO);

        Adocao adocao = new Adocao(adotante, animal);
        Adocao salva = adocaoRepository.save(adocao);

        return AdocaoResponse.de(salva);
    }

    /**
     * Aprova a solicitação: ela passa a APROVADA e o animal passa a ADOTADO.
     * Outras solicitações pendentes do mesmo animal não são alteradas
     * (o gestor as reprova; aprová-las falha, pois o animal já foi adotado).
     */
    @Transactional
    public AdocaoResponse aprovar(UUID adocaoId, String emailGestor) {
        Usuario gestor = buscarGestor(emailGestor);
        Adocao adocao = buscarPendenteComLock(adocaoId);
        Animal animal = travarAnimal(adocao);

        if (animal.getStatus() == StatusAnimal.ADOTADO) {
            throw new ConflitoNegocioException("O animal já foi adotado.");
        }

        adocao.aprovar(gestor);
        animal.setStatus(StatusAnimal.ADOTADO);

        return AdocaoResponse.de(adocao);
    }

    /**
     * Reprova a solicitação. Se o animal estava EM_PROCESSO e não restam
     * outras solicitações pendentes para ele, volta a ficar DISPONIVEL.
     */
    @Transactional
    public AdocaoResponse reprovar(UUID adocaoId, String motivo, String emailGestor) {
        Usuario gestor = buscarGestor(emailGestor);
        Adocao adocao = buscarPendenteComLock(adocaoId);
        Animal animal = travarAnimal(adocao);

        String motivoNormalizado = (motivo == null || motivo.isBlank()) ? null : motivo.trim();
        adocao.reprovar(gestor, motivoNormalizado);

        if (animal.getStatus() == StatusAnimal.EM_PROCESSO
                && !adocaoRepository.existsByAnimalIdAndStatus(animal.getId(), StatusAdocao.PENDENTE)) {
            animal.setStatus(StatusAnimal.DISPONIVEL);
        }

        return AdocaoResponse.de(adocao);
    }

    @Transactional(readOnly = true)
    public java.util.List<AdocaoResponse> listar(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(CredenciaisInvalidasException::new);

        java.util.List<Adocao> adocoes;

        if (usuario.getPerfil() == PerfilUsuario.APOIADOR) {
            adocoes = adocaoRepository
                    .findByAdotanteEmailOrderByDataSolicitacaoDesc(email);
        } else if (usuario.getPerfil() == PerfilUsuario.GESTOR_ONG) {
            adocoes = adocaoRepository.findAllByOrderByDataSolicitacaoDesc();
        } else {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Perfil sem permissão para consultar adoções.");
        }

        return adocoes.stream()
                .map(AdocaoResponse::de)
                .toList();
    }

    private Usuario buscarGestor(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(CredenciaisInvalidasException::new);

        if (usuario.getPerfil() != PerfilUsuario.GESTOR_ONG) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Apenas gestores da ONG podem decidir solicitações de adoção.");
        }
        return usuario;
    }

    private Adocao buscarPendenteComLock(UUID adocaoId) {
        Adocao adocao = adocaoRepository.findWithLockById(adocaoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Solicitação de adoção não encontrada."));

        if (!adocao.estaPendente()) {
            throw new ConflitoNegocioException(
                    "A solicitação já foi decidida (" + adocao.getStatus() + ").");
        }
        return adocao;
    }

    private Animal travarAnimal(Adocao adocao) {
        return animalRepository.findWithLockById(adocao.getAnimal().getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Animal não encontrado."));
    }
}
