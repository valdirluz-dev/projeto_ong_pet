package com.pet.ong.animal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

@Service
public class AnimalService {

    private final AnimalRepository animalRepository;

    public AnimalService(AnimalRepository animalRepository) {
        this.animalRepository = animalRepository;
    }

    @Transactional
    public Animal cadastrar(Animal animal) {
        animal.setId(null);
        animal.setStatus(StatusAnimal.DISPONIVEL);
        return animalRepository.save(animal);
    }

    @Transactional(readOnly = true)
    public Animal buscarPorId(UUID id) {
        return animalRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Animal não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<Animal> listarTodos() {
        return animalRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Page<Animal> listarTodos(StatusAnimal status, Pageable pageable) {
        return status == null
                ? animalRepository.findAll(pageable)
                : animalRepository.findByStatus(status, pageable);
    }

    @Transactional(readOnly = true)
    public Page<Animal> listarDisponiveis(
            PorteAnimal porte,
            String especie,
            Integer idadeMin,
            Integer idadeMax,
            Pageable pageable
    ) {
        if (especie != null && especie.isBlank()) {
            especie = null;
        }

        return animalRepository.buscarVitrine(
                StatusAnimal.DISPONIVEL,
                porte,
                especie,
                idadeMin,
                idadeMax,
                pageable
        );
    }

    @Transactional
    public Animal atualizar(UUID id, Animal dados) {
        Animal animal = buscarPorId(id);

        animal.setNome(dados.getNome());
        animal.setEspecie(dados.getEspecie());
        animal.setRaca(dados.getRaca());
        animal.setIdadeMeses(dados.getIdadeMeses());
        animal.setPorte(dados.getPorte());
        animal.setCondicaoSaude(dados.getCondicaoSaude());
        animal.setFotos(dados.getFotos());

        return animalRepository.save(animal);
    }

    @Transactional
    public Animal alterarStatus(UUID id, StatusAnimal status) {
        Animal animal = buscarPorId(id);
        animal.setStatus(status);
        return animalRepository.save(animal);
    }

    @Transactional
    public void excluir(UUID id) {
        Animal animal = buscarPorId(id);
        animalRepository.delete(animal);
    }
}
