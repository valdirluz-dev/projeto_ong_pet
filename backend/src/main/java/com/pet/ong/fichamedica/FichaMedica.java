package com.pet.ong.fichamedica;

import com.pet.ong.animal.Animal;
import com.pet.ong.usuario.Usuario;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "ficha_medica")
public class FichaMedica {

    public static final int MAX_FOTOS = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "animal_id", nullable = false, updatable = false)
    private Animal animal;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cadastrada_por_id", nullable = false, updatable = false)
    private Usuario cadastradaPor;

    @Column(name = "data_atendimento", nullable = false)
    private LocalDate dataAtendimento;

    @Column(length = 150)
    private String veterinario;

    @Column(name = "peso_kg", precision = 6, scale = 2)
    private BigDecimal pesoKg;

    @Column(nullable = false)
    private boolean castrado;

    @Column(nullable = false)
    private boolean vermifugado;

    @Column(length = 500)
    private String vacinas;

    @Column(nullable = false, length = 2000)
    private String diagnostico;

    @Column(length = 2000)
    private String tratamento;

    @Column(length = 2000)
    private String observacoes;

    @OneToMany(mappedBy = "fichaMedica", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC")
    private List<FichaMedicaFoto> fotos = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected FichaMedica() {
    }

    public FichaMedica(Animal animal, Usuario cadastradaPor) {
        this.animal = animal;
        this.cadastradaPor = cadastradaPor;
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

    public FichaMedicaFoto adicionarFoto(String nomeArquivo, String nomeOriginal,
                                         String contentType, long tamanhoBytes) {
        if (fotos.size() >= MAX_FOTOS) {
            throw new IllegalStateException("Uma ficha médica aceita no máximo " + MAX_FOTOS + " fotos.");
        }
        FichaMedicaFoto foto = new FichaMedicaFoto(
                this, fotos.size() + 1, nomeArquivo, nomeOriginal, contentType, tamanhoBytes);
        fotos.add(foto);
        return foto;
    }

    public UUID getId() { return id; }
    public Animal getAnimal() { return animal; }
    public Usuario getCadastradaPor() { return cadastradaPor; }

    public LocalDate getDataAtendimento() { return dataAtendimento; }
    public void setDataAtendimento(LocalDate dataAtendimento) { this.dataAtendimento = dataAtendimento; }

    public String getVeterinario() { return veterinario; }
    public void setVeterinario(String veterinario) { this.veterinario = veterinario; }

    public BigDecimal getPesoKg() { return pesoKg; }
    public void setPesoKg(BigDecimal pesoKg) { this.pesoKg = pesoKg; }

    public boolean isCastrado() { return castrado; }
    public void setCastrado(boolean castrado) { this.castrado = castrado; }

    public boolean isVermifugado() { return vermifugado; }
    public void setVermifugado(boolean vermifugado) { this.vermifugado = vermifugado; }

    public String getVacinas() { return vacinas; }
    public void setVacinas(String vacinas) { this.vacinas = vacinas; }

    public String getDiagnostico() { return diagnostico; }
    public void setDiagnostico(String diagnostico) { this.diagnostico = diagnostico; }

    public String getTratamento() { return tratamento; }
    public void setTratamento(String tratamento) { this.tratamento = tratamento; }

    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }

    public List<FichaMedicaFoto> getFotos() { return fotos; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
