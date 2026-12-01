ALTER TABLE adocao ADD
    data_decisao DATETIMEOFFSET NULL,
    decidido_por_id UNIQUEIDENTIFIER NULL REFERENCES usuario (id),
    motivo_reprovacao NVARCHAR(500) NULL;
