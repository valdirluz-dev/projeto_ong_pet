package com.pet.ong.animal;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "animal")
public class Animal {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false, length = 50)
    private String especie;

    @Column(length = 100)
    private String raca;

    @Column(name = "idade_meses")
    private Integer idadeMeses;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PorteAnimal porte;

    @Column(name = "condicao_saude")
    private String condicaoSaude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusAnimal status;

    /** JSON com as fotos do animal (coluna "fotos"). */
    @Column
    private String fotos;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Animal() {
    }

    @PrePersist
    protected void prePersist() {
        Instant agora = Instant.now();
        createdAt = agora;
        updatedAt = agora;
    }

    @PreUpdate
    protected void preUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getEspecie() { return especie; }
    public void setEspecie(String especie) { this.especie = especie; }

    public String getRaca() { return raca; }
    public void setRaca(String raca) { this.raca = raca; }

    public Integer getIdadeMeses() { return idadeMeses; }
    public void setIdadeMeses(Integer idadeMeses) { this.idadeMeses = idadeMeses; }

    public PorteAnimal getPorte() { return porte; }
    public void setPorte(PorteAnimal porte) { this.porte = porte; }

    public String getCondicaoSaude() { return condicaoSaude; }
    public void setCondicaoSaude(String condicaoSaude) { this.condicaoSaude = condicaoSaude; }

    public StatusAnimal getStatus() { return status; }
    public void setStatus(StatusAnimal status) { this.status = status; }

    public String getFotos() { return fotos; }
    public void setFotos(String fotos) { this.fotos = fotos; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
