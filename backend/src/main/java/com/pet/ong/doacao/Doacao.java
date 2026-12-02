package com.pet.ong.doacao;

import com.pet.ong.usuario.Usuario;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "doacao")
public class Doacao {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doador_id", nullable = false, updatable = false)
    private Usuario doador;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusDoacao status = StatusDoacao.RECEBIDA;

    @Column(name = "data_doacao", nullable = false)
    private Instant dataDoacao;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "doacao", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemDoacao> itens = new ArrayList<>();

    protected Doacao() {}

    public Doacao(Usuario doador) {
        this.doador = doador;
    }

    public void adicionarItem(com.pet.ong.item.Item item, java.math.BigDecimal quantidade) {
        itens.add(new ItemDoacao(this, item, quantidade));
    }

    public void avancarStatus(StatusDoacao novoStatus) {
        if (status == StatusDoacao.RECEBIDA && novoStatus == StatusDoacao.EM_TRIAGEM
                || status == StatusDoacao.EM_TRIAGEM && novoStatus == StatusDoacao.DISTRIBUIDA) {
            status = novoStatus;
        } else {
            throw new IllegalArgumentException("Transição de status inválida.");
        }
    }

    @PrePersist
    protected void prePersist() {
        Instant agora = Instant.now();
        dataDoacao = agora;
        createdAt = agora;
        updatedAt = agora;
    }

    @PreUpdate
    protected void preUpdate() { updatedAt = Instant.now(); }

    public UUID getId() { return id; }
    public Usuario getDoador() { return doador; }
    public StatusDoacao getStatus() { return status; }
    public Instant getDataDoacao() { return dataDoacao; }
    public List<ItemDoacao> getItens() { return itens; }
}
