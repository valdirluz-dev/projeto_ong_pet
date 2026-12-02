package com.pet.ong.adocao;

import com.pet.ong.animal.Animal;
import com.pet.ong.usuario.Usuario;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "adocao")
public class Adocao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "adotante_id", nullable = false, updatable = false)
    private Usuario adotante;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "animal_id", nullable = false, updatable = false)
    private Animal animal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusAdocao status;

    @Column(name = "data_solicitacao", nullable = false)
    private Instant dataSolicitacao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "decidido_por_id")
    private Usuario decididoPor;

    @Column(name = "data_decisao")
    private Instant dataDecisao;

    @Column(name = "motivo_reprovacao", length = 500)
    private String motivoReprovacao;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Adocao() {
    }

    public Adocao(Usuario adotante, Animal animal) {
        this.adotante = adotante;
        this.animal = animal;
        this.status = StatusAdocao.PENDENTE;
    }

    @PrePersist
    protected void prePersist() {
        Instant agora = Instant.now();
        if (dataSolicitacao == null) {
            dataSolicitacao = agora;
        }
        createdAt = agora;
        updatedAt = agora;
    }

    @PreUpdate
    protected void preUpdate() {
        updatedAt = Instant.now();
    }

    public boolean estaPendente() {
        return status == StatusAdocao.PENDENTE;
    }

    public void aprovar(Usuario gestor) {
        registrarDecisao(StatusAdocao.APROVADA, gestor, null);
    }

    public void reprovar(Usuario gestor, String motivo) {
        registrarDecisao(StatusAdocao.REPROVADA, gestor, motivo);
    }

    private void registrarDecisao(StatusAdocao novoStatus, Usuario gestor, String motivo) {
        this.status = novoStatus;
        this.decididoPor = gestor;
        this.dataDecisao = Instant.now();
        this.motivoReprovacao = motivo;
    }

    public UUID getId() { return id; }
    public Usuario getAdotante() { return adotante; }
    public Animal getAnimal() { return animal; }
    public StatusAdocao getStatus() { return status; }
    public Instant getDataSolicitacao() { return dataSolicitacao; }
    public Usuario getDecididoPor() { return decididoPor; }
    public Instant getDataDecisao() { return dataDecisao; }
    public String getMotivoReprovacao() { return motivoReprovacao; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
