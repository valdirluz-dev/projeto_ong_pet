package com.pet.ong.fichamedica;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ficha_medica_foto")
public class FichaMedicaFoto {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ficha_medica_id", nullable = false, updatable = false)
    private FichaMedica fichaMedica;

    @Column(nullable = false)
    private int ordem;

    @Column(name = "nome_arquivo", nullable = false, length = 100)
    private String nomeArquivo;

    @Column(name = "nome_original", length = 255)
    private String nomeOriginal;

    @Column(name = "content_type", nullable = false, length = 50)
    private String contentType;

    @Column(name = "tamanho_bytes", nullable = false)
    private long tamanhoBytes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected FichaMedicaFoto() {
    }

    FichaMedicaFoto(FichaMedica fichaMedica, int ordem, String nomeArquivo,
                    String nomeOriginal, String contentType, long tamanhoBytes) {
        this.fichaMedica = fichaMedica;
        this.ordem = ordem;
        this.nomeArquivo = nomeArquivo;
        this.nomeOriginal = nomeOriginal;
        this.contentType = contentType;
        this.tamanhoBytes = tamanhoBytes;
    }

    @PrePersist
    protected void prePersist() {
        createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public FichaMedica getFichaMedica() { return fichaMedica; }
    public int getOrdem() { return ordem; }
    public String getNomeArquivo() { return nomeArquivo; }
    public String getNomeOriginal() { return nomeOriginal; }
    public String getContentType() { return contentType; }
    public long getTamanhoBytes() { return tamanhoBytes; }
    public Instant getCreatedAt() { return createdAt; }
}
 