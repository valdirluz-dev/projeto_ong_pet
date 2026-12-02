package com.pet.ong.adocao;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "adocao")
public class Adocao {

    public enum Status { PENDENTE, APROVADA, REPROVADA }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "adotante_id", nullable = false)
    private UUID adotanteId;

    @Column(name = "animal_id", nullable = false)
    private UUID animalId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status;

    @Column(name = "data_solicitacao", nullable = false)
    private Instant dataSolicitacao;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void prePersist() {
        Instant agora = Instant.now();
        dataSolicitacao = agora;
        createdAt = agora;
        updatedAt = agora;
        if (status == null) {
            status = Status.PENDENTE;
        }
    }

    @PreUpdate
    protected void preUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getAdotanteId() { return adotanteId; }
    public void setAdotanteId(UUID adotanteId) { this.adotanteId = adotanteId; }
    public UUID getAnimalId() { return animalId; }
    public void setAnimalId(UUID animalId) { this.animalId = animalId; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getDataSolicitacao() { return dataSolicitacao; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}