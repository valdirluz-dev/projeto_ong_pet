package com.pet.ong.doacao;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class DoacaoService {

    private final DoacaoRepository doacaoRepository;

    public DoacaoService(DoacaoRepository doacaoRepository) {
        this.doacaoRepository = doacaoRepository;
    }

    @Transactional
    public Doacao atualizarStatus(UUID id, StatusDoacao novoStatus) {

        if (novoStatus == null) {
            throw new IllegalArgumentException("O status da doação é obrigatório");
        }

        Doacao doacao = doacaoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Doação não encontrada"
                ));

        doacao.setStatus(novoStatus);

        return doacaoRepository.save(doacao);
    }
}