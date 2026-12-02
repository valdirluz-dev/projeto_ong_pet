CREATE TABLE item_doacao (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    doacao_id UNIQUEIDENTIFIER NOT NULL REFERENCES doacao (id) ON DELETE CASCADE,
    item_id UNIQUEIDENTIFIER NOT NULL REFERENCES item (id),
    quantidade_doada NUMERIC(10,2) NOT NULL,
    CONSTRAINT uq_item_doacao_multiplo UNIQUE (doacao_id, item_id),
    CONSTRAINT ck_item_doacao_qtd CHECK (quantidade_doada > 0)
);

CREATE INDEX idx_item_doacao_doacao_id ON item_doacao (doacao_id);
CREATE INDEX idx_item_doacao_item_id ON item_doacao (item_id);