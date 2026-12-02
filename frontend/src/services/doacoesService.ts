import type {
  Doacao,
  DoacaoHistorico,
  StatusDoacao,
  UnidadeMedida,
  UsuarioPublico,
} from '../types/ongpet';
import { api } from './api';

interface BackendHistorico {
  id: string;
  status: StatusDoacao;
  alteradoEm: string;
}

interface BackendDoacao {
  id: string;
  doadorId: string;
  doador?: UsuarioPublico;
  status: StatusDoacao;
  dataDoacao: string;
  itens: Array<{
    id: string;
    itemId: string;
    nome: string;
    quantidade: number;
    unidadeMedida: UnidadeMedida;
  }>;
  historico: BackendHistorico[];
}

export interface DoacaoItemInput {
  itemId: string;
  quantidade: number;
}

export interface DoacaoFilterParams {
  status?: string;
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  size?: number;
}

function normalizeHistory(id: string, entry: BackendHistorico, index: number): DoacaoHistorico {
  return {
    id: entry.id || `${id}-${index}`,
    doacaoId: id,
    status: entry.status,
    alteradoEm: entry.alteradoEm,
  };
}

function normalizeDoacao(raw: BackendDoacao): Doacao {
  return {
    id: raw.id,
    doadorId: raw.doadorId,
    doador: raw.doador,
    status: raw.status,
    dataDoacao: raw.dataDoacao,
    itens: raw.itens.map((item) => ({
      id: item.id,
      doacaoId: raw.id,
      itemId: item.itemId,
      itemNome: item.nome,
      unidadeMedida: item.unidadeMedida,
      quantidadeDoada: Number(item.quantidade),
    })),
    historico: (raw.historico ?? []).map((entry, index) => normalizeHistory(raw.id, entry, index)),
  };
}

export async function listarDoacoesApi(): Promise<Doacao[]> {
  const result = await api.get<BackendDoacao[]>('/v1/doacoes');
  return result.map(normalizeDoacao);
}

export async function buscarDoacaoApi(id: string): Promise<Doacao> {
  const result = await api.get<BackendDoacao>(`/v1/doacoes/${encodeURIComponent(id)}`);
  return normalizeDoacao(result);
}

export async function registrarDoacaoApi(itens: DoacaoItemInput[]): Promise<Doacao> {
  const result = await api.post<BackendDoacao>('/v1/doacoes', {
    itens: itens.map((item) => ({ itemId: item.itemId, quantidade: item.quantidade })),
  });
  return normalizeDoacao(result);
}

export async function atualizarStatusDoacaoApi(id: string, status: StatusDoacao): Promise<Doacao> {
  const result = await api.patch<BackendDoacao>(`/v1/doacoes/${encodeURIComponent(id)}/status`, { status });
  return normalizeDoacao(result);
}

export async function consultarHistoricoDoacaoApi(id: string): Promise<DoacaoHistorico[]> {
  const result = await api.get<BackendHistorico[]>(`/v1/doacoes/${encodeURIComponent(id)}/historico`);
  return result.map((entry, index) => normalizeHistory(id, entry, index));
}
