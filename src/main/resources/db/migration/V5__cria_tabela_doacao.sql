CREATE TABLE doacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doador_id UUID NOT NULL REFERENCES usuario (id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL,
    data_doacao TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_doacao_status CHECK (status IN ('RECEBIDA', 'EM_TRIAGEM', 'DISTRIBUIDA'))
);

CREATE INDEX idx_doacao_doador_id ON doacao (doador_id);
