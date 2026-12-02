import { api } from './api';

export interface FichaMedicaInput {
  dataAtendimento: string;
  veterinario?: string | null;
  pesoKg?: number | null;
  castrado: boolean;
  vermifugado: boolean;
  vacinas?: string | null;
  diagnostico: string;
  tratamento?: string | null;
  observacoes?: string | null;
}

export interface FichaMedicaResponse {
  id: string;
  animalId: string;
  dataAtendimento: string;
  veterinario: string | null;
  pesoKg: number | null;
  castrado: boolean;
  vermifugado: boolean;
  vacinas: string | null;
  diagnostico: string;
  tratamento: string | null;
  observacoes: string | null;
  fotos: Array<{
    id: string;
    ordem: number;
    nomeOriginal: string;
    contentType: string;
    tamanhoBytes: number;
    url: string;
  }>;
  createdAt: string;
}

export async function criarFichaMedicaApi(
  animalId: string,
  dados: FichaMedicaInput,
  fotos: File[],
): Promise<FichaMedicaResponse> {
  if (fotos.length > 5) {
    throw new RangeError('É permitido enviar no máximo 5 fotos por ficha médica.');
  }

  const formData = new FormData();
  formData.append('dados', new Blob([JSON.stringify(dados)], { type: 'application/json' }));
  fotos.forEach((foto) => formData.append('fotos', foto, foto.name));

  return api.post<FichaMedicaResponse>(
    `/v1/animais/${encodeURIComponent(animalId)}/fichas-medicas`,
    formData,
  );
}

export async function buscarFotoFichaMedicaApi(
  animalId: string,
  fichaId: string,
  fotoId: string,
): Promise<Blob> {
  return api.get<Blob>(
    `/v1/animais/${encodeURIComponent(animalId)}/fichas-medicas/${encodeURIComponent(fichaId)}/fotos/${encodeURIComponent(fotoId)}`,
    undefined,
    { responseType: 'blob' },
  );
}
