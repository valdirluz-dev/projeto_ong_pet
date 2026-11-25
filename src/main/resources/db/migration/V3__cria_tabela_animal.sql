CREATE TABLE animal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raca VARCHAR(100),
    idade_meses INTEGER,
    porte VARCHAR(30) NOT NULL,
    condicao_saude TEXT,
    status VARCHAR(30) NOT NULL,
    fotos JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_animal_status CHECK (status IN ('DISPONIVEL', 'EM_PROCESSO', 'ADOTADO')),
    CONSTRAINT ck_animal_porte CHECK (porte IN ('PEQUENO', 'MEDIO', 'GRANDE'))
);