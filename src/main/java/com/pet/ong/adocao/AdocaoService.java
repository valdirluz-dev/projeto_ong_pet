package com.pet.ong.adocao;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AdocaoService {

    private final AdocaoRepository adocaoRepository;

    public AdocaoService(AdocaoRepository adocaoRepository) {
        this.adocaoRepository = adocaoRepository;
    }

    @Transactional
    public Adocao solicitar(UUID adotanteId, UUID animalId) {
        // TODO: quando o modulo animal estiver pronto, validar que o animal
        // existe e esta DISPONIVEL.

        if (adocaoRepository.existsByAdotanteIdAndAnimalIdAndStatus(
                adotanteId, animalId, Adocao.Status.PENDENTE)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ja existe uma solicitacao pendente para este animal.");
        }

        Adocao adocao = new Adocao();
        adocao.setAdotanteId(adotanteId);
        adocao.setAnimalId(animalId);
        adocao.setStatus(Adocao.Status.PENDENTE);
        return adocaoRepository.save(adocao);
    }
}