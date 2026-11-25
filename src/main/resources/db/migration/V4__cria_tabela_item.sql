CREATE TABLE item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(150) NOT NULL,
    categoria VARCHAR(100),
    quantidade_necessaria NUMERIC(10,2) NOT NULL,
    unidade_medida VARCHAR(20) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_item_qtd_nec CHECK (quantidade_necessaria > 0)
);
