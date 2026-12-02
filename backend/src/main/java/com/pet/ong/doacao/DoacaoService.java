package com.pet.ong.doacao;

import com.pet.ong.doacao.dto.*;
import com.pet.ong.item.*;
import com.pet.ong.usuario.*;
import com.pet.ong.shared.exception.*;
import com.pet.ong.usuario.exception.CredenciaisInvalidasException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import java.util.List;

@Service
public class DoacaoService {
    private final DoacaoRepository doacaoRepository;
    private final ItemRepository itemRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistoricoStatusDoacaoRepository historicoRepository;

    public DoacaoService(
            DoacaoRepository dr,
            ItemRepository ir,
            UsuarioRepository ur,
            HistoricoStatusDoacaoRepository hr) {
        this.doacaoRepository = dr;
        this.itemRepository = ir;
        this.usuarioRepository = ur;
        this.historicoRepository = hr;
    }

    @Transactional
    public DoacaoResponse registrar(DoacaoRequest request, String email) {
        Usuario apoiador = usuarioRepository.findByEmail(email)
            .orElseThrow(CredenciaisInvalidasException::new);

        if (apoiador.getPerfil() != PerfilUsuario.APOIADOR)
            throw new AccessDeniedException("Apenas apoiadores podem registrar doações.");

        Doacao doacao = new Doacao(apoiador);

        for (DoacaoRequest.ItemRequest req : request.itens()) {
            Item item = itemRepository.findByIdAndAtivoTrue(req.itemId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Item ativo não encontrado."));
            doacao.adicionarItem(item, req.quantidade());
        }

        Doacao salva = doacaoRepository.save(doacao);
        historicoRepository.save(
            new HistoricoStatusDoacao(salva, salva.getStatus())
        );

        return resposta(salva);
    }

    @Transactional
    public DoacaoResponse atualizarStatus(UUID id, StatusDoacao novoStatus) {
        Doacao doacao = doacaoRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Doação não encontrada."));

        try {
            doacao.avancarStatus(novoStatus);
        } catch (IllegalArgumentException e) {
            throw new ConflitoNegocioException(e.getMessage());
        }

        historicoRepository.save(
            new HistoricoStatusDoacao(doacao, doacao.getStatus())
        );

        return resposta(doacao);
    }

    @Transactional(readOnly = true)
    public List<DoacaoResponse> listar(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
            .orElseThrow(CredenciaisInvalidasException::new);
        List<Doacao> registros = usuario.getPerfil() == PerfilUsuario.GESTOR_ONG
            ? doacaoRepository.findAllByOrderByDataDoacaoDesc()
            : doacaoRepository.findByDoadorEmailIgnoreCaseOrderByDataDoacaoDesc(email);
        return registros.stream().map(this::resposta).toList();
    }

    @Transactional(readOnly = true)
    public DoacaoResponse buscar(UUID id, String email) {
        Doacao doacao = doacaoRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Doação não encontrada."));
        Usuario usuario = usuarioRepository.findByEmail(email)
            .orElseThrow(CredenciaisInvalidasException::new);
        if (usuario.getPerfil() != PerfilUsuario.GESTOR_ONG
                && !doacao.getDoador().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Você não tem acesso a esta doação.");
        }
        return resposta(doacao);
    }

    @Transactional(readOnly = true)
    public List<HistoricoStatusDoacaoResponse> consultarHistorico(UUID id, String email) {
        Doacao doacao = doacaoRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Doação não encontrada."));

        Usuario usuario = usuarioRepository.findByEmail(email)
            .orElseThrow(CredenciaisInvalidasException::new);
        if (usuario.getPerfil() != PerfilUsuario.GESTOR_ONG
                && !doacao.getDoador().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Você não tem acesso ao histórico desta doação.");
        }

        return historico(id);
    }

    private DoacaoResponse resposta(Doacao doacao) {
        return DoacaoResponse.de(doacao, historico(doacao.getId()));
    }

    private List<HistoricoStatusDoacaoResponse> historico(UUID id) {
        return historicoRepository.findByDoacaoIdOrderByAlteradoEmAsc(id)
            .stream()
            .map(HistoricoStatusDoacaoResponse::de)
            .toList();
    }

}
