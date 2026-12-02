package com.pet.ong.doacao;

import com.pet.ong.usuario.Usuario;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "doacao")
public class Doacao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doador_id", nullable = false)
    private Usuario doador;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusDoacao status;

    @Column(name = "data_doacao", nullable = false, updatable = false)
    private Instant dataDoacao;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Doacao() {
    }

    @PrePersist
    protected void prePersist() {
        Instant agora = Instant.now();
        dataDoacao = agora;
        createdAt = agora;
        updatedAt = agora;

        if (status == null) {
            status = StatusDoacao.RECEBIDA;
        }
    }

    @PreUpdate
    protected void preUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Usuario getDoador() {
        return doador;
    }

    public void setDoador(Usuario doador) {
        this.doador = doador;
    }

    public StatusDoacao getStatus() {
        return status;
    }

    public void setStatus(StatusDoacao status) {
        this.status = status;
    }

    public Instant getDataDoacao() {
        return dataDoacao;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}