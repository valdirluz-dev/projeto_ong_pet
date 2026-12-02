package com.pet.ong.doacao;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "historico_status_doacao")
public class HistoricoStatusDoacao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doacao_id", nullable = false, updatable = false)
    private Doacao doacao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusDoacao status;

    @Column(name = "alterado_em", nullable = false)
    private Instant alteradoEm;

    protected HistoricoStatusDoacao() {}

    public HistoricoStatusDoacao(Doacao doacao, StatusDoacao status) {
        this.doacao = doacao;
        this.status = status;
        this.alteradoEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Doacao getDoacao() {
        return doacao;
    }

    public StatusDoacao getStatus() {
        return status;
    }

    public Instant getAlteradoEm() {
        return alteradoEm;
    }
}
