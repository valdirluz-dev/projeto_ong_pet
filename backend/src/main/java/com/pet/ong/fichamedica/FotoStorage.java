package com.pet.ong.fichamedica;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/** Armazena fotos em disco (diretório configurável em ongpet.storage.fotos-dir). */
@Component
public class FotoStorage {

    private final Path diretorio;

    public FotoStorage(@Value("${ongpet.storage.fotos-dir:./uploads/fichas-medicas}") String diretorio) {
        this.diretorio = Path.of(diretorio).toAbsolutePath().normalize();
    }

    /** Grava o arquivo com nome gerado pelo servidor e devolve esse nome. */
    public String salvar(MultipartFile arquivo, TipoImagem tipo) {
        String nome = UUID.randomUUID() + tipo.extensao();
        try {
            Files.createDirectories(diretorio);
            try (InputStream in = arquivo.getInputStream()) {
                Files.copy(in, resolver(nome));
            }
            return nome;
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao gravar a foto.", e);
        }
    }

    public Resource carregar(String nome) {
        Path caminho = resolver(nome);
        if (!Files.isReadable(caminho)) {
            return null;
        }
        return new FileSystemResource(caminho);
    }

    public void removerSilenciosamente(String nome) {
        try {
            Files.deleteIfExists(resolver(nome));
        } catch (IOException | RuntimeException ignorado) {
            // limpeza best-effort
        }
    }

    private Path resolver(String nome) {
        Path caminho = diretorio.resolve(nome).normalize();
        if (!caminho.startsWith(diretorio)) {
            throw new IllegalArgumentException("Nome de arquivo inválido.");
        }
        return caminho;
    }
}
