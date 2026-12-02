import type {
    Animal,
    PageResponse,
    PorteAnimal,
    StatusAnimal,
} from '../types/ongpet';
import { api } from './api';

export interface AnimalFilterParams {
    busca?: string;
    especie?: string;
    porte?: PorteAnimal | '';
    raca?: string;
    idadeMin?: number | '';
    idadeMax?: number | '';
    idadeMaxMeses?: number | '';
    status?: StatusAnimal | '';
    gestao?: boolean;
    page?: number;
    size?: number;
}

export interface SaveAnimalInput {
    id?: string;
    nome: string;
    especie: string;
    raca?: string | null;
    idadeMeses?: number | null;
    porte: PorteAnimal;
    condicaoSaude?: string | null;
    fotos?: string[];
}

interface BackendAnimalPayload {
    id?: string;
    nome: string;
    especie: string;
    raca: string | null;
    idadeMeses: number | null;
    porte: PorteAnimal;
    condicaoSaude: string | null;
    fotos: string | null;
}

interface SpringPage<T> {
    content: T[];
    number?: number;
    page?: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

function parseFotos(rawFotos: unknown): string[] {
    if (Array.isArray(rawFotos)) {
        return rawFotos.filter((item): item is string => typeof item === 'string');
    }
    if (typeof rawFotos !== 'string' || !rawFotos.trim()) {
        return [];
    }
    try {
        const parsed = JSON.parse(rawFotos);
        return Array.isArray(parsed)
            ? parsed.filter((item): item is string => typeof item === 'string')
            : [];
    } catch {
        return [rawFotos.trim()];
    }
}

function serializeFotos(fotos?: string[]): string | null {
    if (!fotos || fotos.length === 0) {
        return null;
    }
    const limpas = fotos.map((f) => f.trim()).filter(Boolean);
    return limpas.length > 0 ? JSON.stringify(limpas) : null;
}

export function normalizeAnimal(raw: Record<string, unknown>): Animal {
    const id = String(raw.id ?? '');
    const now = new Date().toISOString();
    return {
        id,
        nome: String(raw.nome ?? ''),
        especie: String(raw.especie ?? ''),
        raca: raw.raca === null || raw.raca === undefined ? null : String(raw.raca),
        idadeMeses:
            raw.idadeMeses === null || raw.idadeMeses === undefined
                ? null
                : Number(raw.idadeMeses),
        porte: (raw.porte as PorteAnimal) ?? 'MEDIO',
        condicaoSaude:
            raw.condicaoSaude === null || raw.condicaoSaude === undefined
                ? null
                : String(raw.condicaoSaude),
        status: (raw.status as StatusAnimal) ?? 'DISPONIVEL',
        fotos: parseFotos(raw.fotos),
        createdAt: String(raw.createdAt ?? now),
        updatedAt: String(raw.updatedAt ?? now),
    };
}

function toBackendPayload(input: SaveAnimalInput): BackendAnimalPayload {
    return {
        ...(input.id ? { id: input.id } : {}),
        nome: input.nome.trim(),
        especie: input.especie.trim(),
        raca: input.raca?.trim() ? input.raca.trim() : null,
        idadeMeses:
            input.idadeMeses === null || input.idadeMeses === undefined || Number.isNaN(input.idadeMeses)
                ? null
                : Number(input.idadeMeses),
        porte: input.porte,
        condicaoSaude: input.condicaoSaude?.trim() ? input.condicaoSaude.trim() : null,
        fotos: serializeFotos(input.fotos),
    };
}

export async function listarAnimaisApi(
    params: AnimalFilterParams = {}
): Promise<PageResponse<Animal>> {
    const effectiveMaxAge =
        params.idadeMax !== undefined && params.idadeMax !== ''
            ? Number(params.idadeMax)
            : params.idadeMaxMeses !== undefined && params.idadeMaxMeses !== ''
                ? Number(params.idadeMaxMeses)
                : undefined;

    const data = await api.get<SpringPage<Record<string, unknown>>>(
        '/v1/animais',
        {
            porte: params.porte || undefined,
            especie: params.especie || undefined,
            idadeMin:
                params.idadeMin !== undefined && params.idadeMin !== ''
                    ? Number(params.idadeMin)
                    : undefined,
            idadeMax: effectiveMaxAge,
            page: params.page ?? 0,
            size: params.size ?? 12,
            gestao: params.gestao || undefined,
        },
        { auth: params.gestao === true }
    );

    let items = (data.content ?? []).map(normalizeAnimal);

    if (params.busca?.trim()) {
        const q = params.busca.trim().toLowerCase();
        items = items.filter(
            (a) =>
                a.nome.toLowerCase().includes(q) ||
                (a.raca ?? '').toLowerCase().includes(q) ||
                a.especie.toLowerCase().includes(q)
        );
    }

    if (params.raca?.trim()) {
        const r = params.raca.trim().toLowerCase();
        items = items.filter((a) => (a.raca ?? '').toLowerCase().includes(r));
    }

    if (params.status) {
        items = items.filter((a) => a.status === params.status);
    }

    return {
        content: items,
        page: data.number ?? data.page ?? params.page ?? 0,
        size: data.size ?? params.size ?? 12,
        totalElements: data.totalElements ?? items.length,
        totalPages: data.totalPages ?? 1,
    };
}

export async function buscarAnimalPorIdApi(id: string): Promise<Animal> {
    const raw = await api.get<Record<string, unknown>>(`/v1/animais/${id}`, undefined, {
        auth: false,
    });
    return normalizeAnimal(raw);
}

export async function salvarAnimalApi(input: SaveAnimalInput): Promise<Animal> {
    const payload = toBackendPayload(input);
    if (input.id) {
        const raw = await api.put<Record<string, unknown>>(`/v1/animais/${input.id}`, payload);
        return normalizeAnimal(raw);
    }
    const raw = await api.post<Record<string, unknown>>('/v1/animais', payload);
    return normalizeAnimal(raw);
}

export async function alterarStatusAnimalApi(
    id: string,
    status: StatusAnimal
): Promise<Animal> {
    // AnimalController espera o enum StatusAnimal diretamente no corpo JSON (ex.: "EM_PROCESSO")
    const raw = await api.patch<Record<string, unknown>>(
        `/v1/animais/${id}/status`,
        JSON.stringify(status),
        {
            headers: { 'Content-Type': 'application/json' },
        }
    );
    return normalizeAnimal(raw);
}