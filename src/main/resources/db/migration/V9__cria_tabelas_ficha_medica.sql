CREATE TABLE ficha_medica (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    animal_id UNIQUEIDENTIFIER NOT NULL REFERENCES animal (id),
    cadastrada_por_id UNIQUEIDENTIFIER NOT NULL REFERENCES usuario (id),
    data_atendimento DATE NOT NULL,
    veterinario NVARCHAR(150) NULL,
    peso_kg DECIMAL(6, 2) NULL,
    castrado BIT NOT NULL DEFAULT 0,
    vermifugado BIT NOT NULL DEFAULT 0,
    vacinas NVARCHAR(500) NULL,
    diagnostico NVARCHAR(2000) NOT NULL,
    tratamento NVARCHAR(2000) NULL,
    observacoes NVARCHAR(2000) NULL,
    created_at DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updated_at DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT ck_ficha_medica_peso CHECK (peso_kg IS NULL OR peso_kg > 0)
);

CREATE INDEX idx_ficha_medica_animal_id ON ficha_medica (animal_id);

CREATE TABLE ficha_medica_foto (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ficha_medica_id UNIQUEIDENTIFIER NOT NULL REFERENCES ficha_medica (id) ON DELETE CASCADE,
    ordem INT NOT NULL,
    nome_arquivo VARCHAR(100) NOT NULL,
    nome_original NVARCHAR(255) NULL,
    content_type VARCHAR(50) NOT NULL,
    tamanho_bytes BIGINT NOT NULL,
    created_at DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    -- garante no banco o limite de 5 fotos por ficha
    CONSTRAINT ck_ficha_medica_foto_ordem CHECK (ordem BETWEEN 1 AND 5),
    CONSTRAINT uq_ficha_medica_foto_ordem UNIQUE (ficha_medica_id, ordem)
);
