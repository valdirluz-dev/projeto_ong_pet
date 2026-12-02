CREATE TABLE animal (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raca VARCHAR(100),
    idade_meses INT,
    porte VARCHAR(30) NOT NULL,
    condicao_saude NVARCHAR(MAX),
    status VARCHAR(30) NOT NULL,
    fotos NVARCHAR(MAX),
    created_at DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updated_at DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT ck_animal_status CHECK (status IN ('DISPONIVEL', 'EM_PROCESSO', 'ADOTADO')),
    CONSTRAINT ck_animal_porte CHECK (porte IN ('PEQUENO', 'MEDIO', 'GRANDE')),
    CONSTRAINT ck_animal_fotos_json CHECK (fotos IS NULL OR ISJSON(fotos) = 1)
);