package com.pet.ong.item;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "item")
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 100)
    private String categoria;

    @Column(name = "quantidade_necessaria", nullable = false, precision = 10, scale = 2)
    private BigDecimal quantidadeNecessaria;

    @Column(name = "unidade_medida", nullable = false, length = 20)
    private String unidadeMedida;

    @Column(nullable = false)
    private boolean ativo = true;

    @Transient
    private java.math.BigDecimal quantidadeArrecadada = java.math.BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Item() {
    }

    @PrePersist
    protected void prePersist() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void preUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getNome() { return nome; }
    public String getCategoria() { return categoria; }
    public BigDecimal getQuantidadeNecessaria() { return quantidadeNecessaria; }
    public String getUnidadeMedida() { return unidadeMedida; }
    public boolean isAtivo() { return ativo; }
    public java.math.BigDecimal getQuantidadeArrecadada() { return quantidadeArrecadada; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setNome(String nome) { this.nome = nome; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public void setQuantidadeNecessaria(BigDecimal quantidadeNecessaria) {
        this.quantidadeNecessaria = quantidadeNecessaria;
    }
    public void setUnidadeMedida(String unidadeMedida) { this.unidadeMedida = unidadeMedida; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
    public void setQuantidadeArrecadada(java.math.BigDecimal quantidadeArrecadada) {
        this.quantidadeArrecadada = quantidadeArrecadada;
    }
}
