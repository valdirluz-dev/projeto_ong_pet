import type { Adocao, PerfilUsuario, PorteAnimal, StatusAdocao, StatusAnimal } from '../types/ongpet';
import { api } from './api';

interface BackendAdocao {
  id: string;
  adotanteId: string;
  animalId: string;
  adotante: {
    id: string;
    nome: string;
    email: string;
    perfil: PerfilUsuario;
  };
  animal: {
    id: string;
    nome: string;
    especie: string;
    raca: string | null;
    porte: PorteAnimal;
    status: StatusAnimal;
    fotoPrincipal: string | null;
  };
  status: StatusAdocao;
  dataSolicitacao: string;
  dataDecisao: string | null;
  motivoReprovacao: string | null;
}

function normalizeAdocao(raw: BackendAdocao): Adocao {
  return {
    id: raw.id,
    adotanteId: raw.adotanteId,
    adotante: raw.adotante,
    animalId: raw.animalId,
    animal: raw.animal,
    status: raw.status,
    dataSolicitacao: raw.dataSolicitacao,
    dataDecisao: raw.dataDecisao ?? undefined,
    motivoReprovacao: raw.motivoReprovacao ?? undefined,
  };
}

export async function listarAdocoesApi(): Promise<Adocao[]> {
  const result = await api.get<BackendAdocao[]>('/v1/adocoes');
  return result.map(normalizeAdocao);
}

export async function solicitarAdocaoApi(animalId: string): Promise<Adocao> {
  const result = await api.post<BackendAdocao>('/v1/adocoes', { animalId });
  return normalizeAdocao(result);
}

export async function aprovarAdocaoApi(id: string): Promise<Adocao> {
  const result = await api.patch<BackendAdocao>(`/v1/adocoes/${encodeURIComponent(id)}/aprovar`);
  return normalizeAdocao(result);
}

export async function reprovarAdocaoApi(id: string, motivo: string): Promise<Adocao> {
  const result = await api.patch<BackendAdocao>(
    `/v1/adocoes/${encodeURIComponent(id)}/reprovar`,
    { motivo },
  );
  return normalizeAdocao(result);
}
