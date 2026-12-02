package com.pet.ong.doacao;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;

public interface DoacaoRepository extends JpaRepository<Doacao, UUID> {
    List<Doacao> findByDoadorEmailIgnoreCaseOrderByDataDoacaoDesc(String email);
    List<Doacao> findAllByOrderByDataDoacaoDesc();
}
