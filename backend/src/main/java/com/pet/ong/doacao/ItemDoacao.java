package com.pet.ong.doacao;

import com.pet.ong.item.Item;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "item_doacao")
public class ItemDoacao {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doacao_id", nullable = false)
    private Doacao doacao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(name = "quantidade_doada", nullable = false, precision = 10, scale = 2)
    private BigDecimal quantidadeDoada;

    protected ItemDoacao() {}

    public ItemDoacao(Doacao doacao, Item item, BigDecimal quantidade) {
        this.doacao = doacao;
        this.item = item;
        this.quantidadeDoada = quantidade;
    }

    public UUID getId() { return id; }
    public Item getItem() { return item; }
    public BigDecimal getQuantidadeDoada() { return quantidadeDoada; }
}
