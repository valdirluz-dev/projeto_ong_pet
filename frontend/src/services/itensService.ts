import type { ItemNecessario, UnidadeMedida } from '../types/ongpet';
import { api } from './api';

interface BackendItem {
  id: string;
  nome: string;
  categoria: string | null;
  quantidadeNecessaria: number;
  quantidadeArrecadada?: number;
  unidadeMedida: UnidadeMedida;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaveItemInput {
  nome: string;
  categoria?: string | null;
  quantidadeNecessaria: number;
  quantidadeArrecadada?: number;
  unidadeMedida: UnidadeMedida;
  ativo?: boolean;
}

function normalizeItem(item: BackendItem): ItemNecessario {
  return {
    ...item,
    quantidadeArrecadada: Number(item.quantidadeArrecadada ?? 0),
  };
}

export async function listarItensApi(incluirInativos = false): Promise<ItemNecessario[]> {
  const items = await api.get<BackendItem[]>(
    '/v1/itens',
    incluirInativos ? { incluirInativos: true } : undefined,
    { auth: incluirInativos },
  );
  return items.map(normalizeItem);
}

export async function buscarItemApi(id: string, incluirInativos = false): Promise<ItemNecessario> {
  const item = await api.get<BackendItem>(
    `/v1/itens/${encodeURIComponent(id)}`,
    incluirInativos ? { incluirInativos: true } : undefined,
    { auth: incluirInativos },
  );
  return normalizeItem(item);
}

export async function salvarItemApi(input: SaveItemInput, id?: string): Promise<ItemNecessario> {
  const payload = {
    nome: input.nome.trim(),
    categoria: input.categoria?.trim() || null,
    quantidadeNecessaria: Number(input.quantidadeNecessaria),
    unidadeMedida: input.unidadeMedida,
    ...(input.ativo === undefined ? {} : { ativo: input.ativo }),
  };
  const item = id
    ? await api.put<BackendItem>(`/v1/itens/${encodeURIComponent(id)}`, payload)
    : await api.post<BackendItem>('/v1/itens', payload);
  return normalizeItem(item);
}

export async function deletarItemApi(id: string): Promise<void> {
  await api.delete<void>(`/v1/itens/${encodeURIComponent(id)}`);
}
