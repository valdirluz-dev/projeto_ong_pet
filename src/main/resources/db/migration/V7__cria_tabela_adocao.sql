CREATE TABLE adocao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    adotante_id UUID NOT NULL REFERENCES usuario (id) ON DELETE RESTRICT,
    animal_id UUID NOT NULL REFERENCES animal (id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL,
    data_solicitacao TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_adocao_status CHECK (status IN ('PENDENTE', 'APROVADA', 'REPROVADA'))
);

CREATE INDEX idx_adocao_adotante_id ON adocao (adotante_id);
CREATE INDEX idx_adocao_animal_id ON adocao (animal_id);
