package com.pet.ong.doacao;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface HistoricoStatusDoacaoRepository
        extends JpaRepository<HistoricoStatusDoacao, UUID> {

    List<HistoricoStatusDoacao> findByDoacaoIdOrderByAlteradoEmAsc(UUID doacaoId);
}
