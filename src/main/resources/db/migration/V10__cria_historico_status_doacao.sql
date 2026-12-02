CREATE TABLE historico_status_doacao (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    doacao_id UNIQUEIDENTIFIER NOT NULL REFERENCES doacao (id),
    status VARCHAR(30) NOT NULL,
    alterado_em DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT ck_historico_status_doacao_status
        CHECK (status IN ('RECEBIDA', 'EM_TRIAGEM', 'DISTRIBUIDA'))
);

CREATE INDEX idx_historico_status_doacao_doacao_id
    ON historico_status_doacao (doacao_id);
