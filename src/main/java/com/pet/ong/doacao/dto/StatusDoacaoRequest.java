package com.pet.ong.doacao.dto;

import com.pet.ong.doacao.StatusDoacao;
import jakarta.validation.constraints.NotNull;

public record StatusDoacaoRequest(@NotNull StatusDoacao status) {}
