package com.pet.ong.fichamedica;

import com.pet.ong.animal.Animal;
import com.pet.ong.animal.AnimalRepository;
import com.pet.ong.fichamedica.dto.FichaMedicaRequest;
import com.pet.ong.fichamedica.dto.FichaMedicaResponse;
import com.pet.ong.shared.exception.RecursoNaoEncontradoException;
import com.pet.ong.usuario.PerfilUsuario;
import com.pet.ong.usuario.Usuario;
import com.pet.ong.usuario.UsuarioRepository;
import com.pet.ong.usuario.exception.CredenciaisInvalidasException;
import org.springframework.core.io.Resource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class FichaMedicaService {

    private final FichaMedicaRepository fichaMedicaRepository;
    private final AnimalRepository animalRepository;
    private final UsuarioRepository usuarioRepository;
    private final FotoStorage fotoStorage;

    public FichaMedicaService(
            FichaMedicaRepository fichaMedicaRepository,
            AnimalRepository animalRepository,
            UsuarioRepository usuarioRepository,
            FotoStorage fotoStorage
    ) {
        this.fichaMedicaRepository = fichaMedicaRepository;
        this.animalRepository = animalRepository;
        this.usuarioRepository = usuarioRepository;
        this.fotoStorage = fotoStorage;
    }

    /**
     * Cadastra uma ficha médica para o animal, com até {@value FichaMedica#MAX_FOTOS} fotos
     * (JPEG, PNG ou WEBP). Um animal pode ter várias fichas (histórico de atendimentos).
     * <p>
     * Não é @Transactional de propósito: os arquivos são gravados antes do save
     * e removidos se o save falhar, então o erro de banco precisa surgir aqui dentro.
     */
    public FichaMedicaResponse cadastrar(
            UUID animalId,
            FichaMedicaRequest dados,
            List<MultipartFile> fotos,
            String emailGestor
    ) {
        Usuario gestor = buscarGestor(emailGestor);
        Animal animal = animalRepository.findById(animalId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Animal não encontrado."));

        List<MultipartFile> arquivos = (fotos == null ? List.<MultipartFile>of() : fotos).stream()
                .filter(f -> f != null && !f.isEmpty())
                .toList();

        if (arquivos.size() > FichaMedica.MAX_FOTOS) {
            throw new IllegalArgumentException(
                    "É permitido enviar no máximo " + FichaMedica.MAX_FOTOS + " fotos por ficha médica.");
        }

        // valida todos os arquivos antes de gravar qualquer um
        List<TipoImagem> tipos = new ArrayList<>();
        for (MultipartFile arquivo : arquivos) {
            tipos.add(detectarTipo(arquivo));
        }

        FichaMedica ficha = new FichaMedica(animal, gestor);
        ficha.setDataAtendimento(dados.dataAtendimento());
        ficha.setVeterinario(textoOuNulo(dados.veterinario()));
        ficha.setPesoKg(dados.pesoKg());
        ficha.setCastrado(dados.castrado());
        ficha.setVermifugado(dados.vermifugado());
        ficha.setVacinas(textoOuNulo(dados.vacinas()));
        ficha.setDiagnostico(dados.diagnostico().trim());
        ficha.setTratamento(textoOuNulo(dados.tratamento()));
        ficha.setObservacoes(textoOuNulo(dados.observacoes()));

        List<String> gravados = new ArrayList<>();
        try {
            for (int i = 0; i < arquivos.size(); i++) {
                MultipartFile arquivo = arquivos.get(i);
                TipoImagem tipo = tipos.get(i);
                String nome = fotoStorage.salvar(arquivo, tipo);
                gravados.add(nome);
                ficha.adicionarFoto(nome, arquivo.getOriginalFilename(), tipo.contentType(), arquivo.getSize());
            }
            return FichaMedicaResponse.de(fichaMedicaRepository.saveAndFlush(ficha));
        } catch (RuntimeException e) {
            gravados.forEach(fotoStorage::removerSilenciosamente);
            throw e;
        }
    }

    @Transactional(readOnly = true)
    public FotoArquivo buscarFoto(UUID animalId, UUID fichaId, UUID fotoId) {
        FichaMedica ficha = fichaMedicaRepository.findByIdAndAnimalId(fichaId, animalId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Ficha médica não encontrada."));

        FichaMedicaFoto foto = ficha.getFotos().stream()
                .filter(f -> f.getId().equals(fotoId))
                .findFirst()
                .orElseThrow(() -> new RecursoNaoEncontradoException("Foto não encontrada."));

        Resource recurso = fotoStorage.carregar(foto.getNomeArquivo());
        if (recurso == null) {
            throw new RecursoNaoEncontradoException("Arquivo da foto não encontrado.");
        }
        return new FotoArquivo(recurso, foto.getContentType());
    }

    public record FotoArquivo(Resource recurso, String contentType) {
    }

    private TipoImagem detectarTipo(MultipartFile arquivo) {
        byte[] cabecalho = new byte[12];
        int lidos;
        try (InputStream in = arquivo.getInputStream()) {
            lidos = in.readNBytes(cabecalho, 0, cabecalho.length);
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível ler a foto enviada.");
        }
        return TipoImagem.detectar(cabecalho, lidos)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Formato de foto inválido. Envie imagens JPEG, PNG ou WEBP."));
    }

    private Usuario buscarGestor(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(CredenciaisInvalidasException::new);

        if (usuario.getPerfil() != PerfilUsuario.GESTOR_ONG) {
            throw new AccessDeniedException("Apenas gestores da ONG podem cadastrar fichas médicas.");
        }
        return usuario;
    }

    private static String textoOuNulo(String texto) {
        return (texto == null || texto.isBlank()) ? null : texto.trim();
    }
}
