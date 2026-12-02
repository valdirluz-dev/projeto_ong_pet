'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  alterarStatusAnimalApi,
  buscarAnimalPorIdApi,
  listarAnimaisApi,
  salvarAnimalApi,
  type AnimalFilterParams,
  type SaveAnimalInput,
} from '../services/animaisService';
import { aprovarAdocaoApi, listarAdocoesApi, reprovarAdocaoApi, solicitarAdocaoApi } from '../services/adocoesService';
import {
  buscarDoacaoApi,
  listarDoacoesApi,
  registrarDoacaoApi,
  atualizarStatusDoacaoApi,
  consultarHistoricoDoacaoApi,
  type DoacaoFilterParams,
  type DoacaoItemInput,
} from '../services/doacoesService';
import { buscarItemApi, deletarItemApi, listarItensApi, salvarItemApi, type SaveItemInput } from '../services/itensService';
import {
  api,
  ApiClientError,
  buildAuthSessionFromLogin,
  readStoredSession,
  writeStoredSession,
  type LoginApiResponse,
} from '../services/api';
import type {
  Adocao,
  Animal,
  AuthSession,
  Doacao,
  DoacaoHistorico,
  ItemNecessario,
  PageResponse,
  PerfilUsuario,
  StatusAdocao,
  StatusAnimal,
  StatusDoacao,
  ToastMessage,
} from '../types/ongpet';

export { ApiClientError };

export interface CadastroInput {
  nome: string;
  email: string;
  senha: string;
  perfil: PerfilUsuario;
  codigoConvite?: string;
}

export interface ConfirmationRequest {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
}

interface OngPetContextValue {
  session: AuthSession | null;
  animais: Animal[];
  itens: ItemNecessario[];
  doacoes: Doacao[];
  adocoes: Adocao[];
  toasts: ToastMessage[];
  confirmDialog: ConfirmationRequest | null;
  login(email: string, senha: string): Promise<AuthSession>;
  cadastro(input: CadastroInput): Promise<AuthSession>;
  logout(): void;
  listAnimais(params?: AnimalFilterParams): Promise<PageResponse<Animal>>;
  fetchAnimais(params?: AnimalFilterParams): Promise<PageResponse<Animal>>;
  getAnimal(id: string): Promise<Animal>;
  loadAnimalById(id: string): Promise<Animal>;
  saveAnimal(input: SaveAnimalInput, id?: string): Promise<Animal>;
  setAnimalStatus(id: string, status: StatusAnimal): Promise<Animal>;
  listItens(incluirInativos?: boolean): Promise<ItemNecessario[]>;
  fetchItens(incluirInativos?: boolean): Promise<ItemNecessario[]>;
  getItem(id: string): Promise<ItemNecessario>;
  saveItem(input: SaveItemInput, id?: string): Promise<ItemNecessario>;
  deleteItem(id: string): Promise<void>;
  inativarItem(id: string): Promise<void>;
  listDoacoes(params?: DoacaoFilterParams): Promise<PageResponse<Doacao>>;
  fetchDoacoes(params?: DoacaoFilterParams): Promise<PageResponse<Doacao>>;
  getDoacao(id: string): Promise<Doacao>;
  registrarDoacao(itens: DoacaoItemInput[]): Promise<Doacao>;
  updateDoacaoStatus(id: string, status: StatusDoacao): Promise<Doacao>;
  avancarStatusDoacao(id: string, status: StatusDoacao): Promise<Doacao>;
  getDoacaoHistorico(id: string): Promise<DoacaoHistorico[]>;
  listAdocoes(params?: AdocaoFilterParams): Promise<PageResponse<Adocao>>;
  fetchAdocoes(params?: AdocaoFilterParams): Promise<PageResponse<Adocao>>;
  solicitarAdocao(animalId: string): Promise<Adocao>;
  aprovarAdocao(id: string): Promise<Adocao>;
  reprovarAdocao(id: string, motivo: string): Promise<Adocao>;
  avaliarAdocao(id: string, decisao: 'APROVADA' | 'REPROVADA', motivo?: string): Promise<Adocao>;
  addToast(toast: Omit<ToastMessage, 'id'>): void;
  removeToast(id: string): void;
  dismissToast(id: string): void;
  requestConfirm(request: ConfirmationRequest): Promise<boolean>;
  requestConfirmation(request: ConfirmationRequest): Promise<boolean>;
  resolveConfirmation(confirmed: boolean): void;
}

export interface AdocaoFilterParams {
  status?: StatusAdocao | string;
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  size?: number;
}

const OngPetContext = createContext<OngPetContextValue | null>(null);

function upsert<T extends { id: string }>(current: T[], next: T): T[] {
  return current.some((item) => item.id === next.id)
    ? current.map((item) => (item.id === next.id ? next : item))
    : [next, ...current];
}

function pageOf<T>(items: T[], page = 0, size = 50): PageResponse<T> {
  const start = page * size;
  return {
    content: items.slice(start, start + size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  };
}

function filterByDate<T>(
  value: string,
  dataInicio?: string,
  dataFim?: string,
): boolean {
  const date = value.slice(0, 10);
  return (!dataInicio || date >= dataInicio) && (!dataFim || date <= dataFim);
}

export function OngPetProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [animais, setAnimais] = useState<Animal[]>([]);
  const [itens, setItens] = useState<ItemNecessario[]>([]);
  const [doacoes, setDoacoes] = useState<Doacao[]>([]);
  const [adocoes, setAdocoes] = useState<Adocao[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmationRequest | null>(null);
  const confirmationResolver = useRef<((confirmed: boolean) => void) | null>(null);

  useEffect(() => {
    setSession(readStoredSession());
  }, []);

  const syncSession = useCallback((nextSession: AuthSession | null) => {
    writeStoredSession(nextSession);
    setSession(nextSession);
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    const data = await api.post<LoginApiResponse>(
      '/v1/auth/login',
      { email: email.trim(), senha },
      { auth: false, skipRefresh: true },
    );
    const nextSession = buildAuthSessionFromLogin(data);
    syncSession(nextSession);
    return nextSession;
  }, [syncSession]);

  const cadastro = useCallback(async (input: CadastroInput) => {
    await api.post(
      '/v1/auth/cadastro',
      {
        nome: input.nome.trim(),
        email: input.email.trim(),
        senha: input.senha,
        perfil: input.perfil,
        ...(input.codigoConvite?.trim() ? { codigoConvite: input.codigoConvite.trim() } : {}),
      },
      { auth: false, skipRefresh: true },
    );
    return login(input.email, input.senha);
  }, [login]);

  const logout = useCallback(() => syncSession(null), [syncSession]);

  const fetchAnimais = useCallback(async (params: AnimalFilterParams = {}) => {
    const page = await listarAnimaisApi(params);
    setAnimais((current) => page.content.reduce(upsert, current));
    return page;
  }, []);
  const listAnimais = fetchAnimais;

  const getAnimal = useCallback(async (id: string) => {
    const animal = await buscarAnimalPorIdApi(id);
    setAnimais((current) => upsert(current, animal));
    return animal;
  }, []);
  const loadAnimalById = getAnimal;

  const saveAnimal = useCallback(async (input: SaveAnimalInput, id?: string) => {
    const animal = await salvarAnimalApi({ ...input, ...(id ? { id } : {}) });
    setAnimais((current) => upsert(current, animal));
    return animal;
  }, []);

  const setAnimalStatus = useCallback(async (id: string, status: StatusAnimal) => {
    const animal = await alterarStatusAnimalApi(id, status);
    setAnimais((current) => upsert(current, animal));
    return animal;
  }, []);

  const fetchItens = useCallback(async (incluirInativos = false) => {
    const result = await listarItensApi(incluirInativos);
    setItens((current) => {
      const byId = new Map(current.map((item) => [item.id, item]));
      result.forEach((item) => byId.set(item.id, item));
      return [...byId.values()];
    });
    return result;
  }, []);
  const listItens = fetchItens;

  const getItem = useCallback(async (id: string) => {
    const item = await buscarItemApi(id, session?.usuario.perfil === 'GESTOR_ONG');
    setItens((current) => upsert(current, item));
    return item;
  }, [session]);

  const saveItem = useCallback(async (input: SaveItemInput, id?: string) => {
    const item = await salvarItemApi(input, id);
    setItens((current) => upsert(current, item));
    return item;
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    await deletarItemApi(id);
    setItens((current) => current.map((item) => item.id === id ? { ...item, ativo: false } : item));
  }, []);
  const inativarItem = deleteItem;

  const fetchDoacoes = useCallback(async (params: DoacaoFilterParams = {}) => {
    const all = await listarDoacoesApi();
    setDoacoes(all);
    const filtered = all.filter((doacao) =>
      (!params.status || doacao.status === params.status) &&
      filterByDate(doacao.dataDoacao, params.dataInicio, params.dataFim),
    );
    return pageOf(filtered, params.page ?? 0, params.size ?? 50);
  }, []);
  const listDoacoes = fetchDoacoes;

  const getDoacao = useCallback(async (id: string) => {
    const doacao = await buscarDoacaoApi(id);
    setDoacoes((current) => upsert(current, doacao));
    return doacao;
  }, []);

  const registrarDoacao = useCallback(async (entries: DoacaoItemInput[]) => {
    const doacao = await registrarDoacaoApi(entries);
    setDoacoes((current) => upsert(current, doacao));
    return doacao;
  }, []);

  const updateDoacaoStatus = useCallback(async (id: string, status: StatusDoacao) => {
    const doacao = await atualizarStatusDoacaoApi(id, status);
    setDoacoes((current) => upsert(current, doacao));
    return doacao;
  }, []);
  const avancarStatusDoacao = updateDoacaoStatus;

  const getDoacaoHistorico = useCallback(async (id: string) => {
    return consultarHistoricoDoacaoApi(id);
  }, []);

  const fetchAdocoes = useCallback(async (params: AdocaoFilterParams = {}) => {
    const all = await listarAdocoesApi();
    setAdocoes(all);
    const filtered = all.filter((adocao) =>
      (!params.status || adocao.status === params.status) &&
      filterByDate(adocao.dataSolicitacao, params.dataInicio, params.dataFim),
    );
    return pageOf(filtered, params.page ?? 0, params.size ?? 50);
  }, []);
  const listAdocoes = fetchAdocoes;

  const solicitarAdocao = useCallback(async (animalId: string) => {
    const adocao = await solicitarAdocaoApi(animalId);
    setAdocoes((current) => upsert(current, adocao));
    return adocao;
  }, []);

  const aprovarAdocao = useCallback(async (id: string) => {
    const adocao = await aprovarAdocaoApi(id);
    setAdocoes((current) => upsert(current, adocao));
    return adocao;
  }, []);

  const reprovarAdocao = useCallback(async (id: string, motivo: string) => {
    const adocao = await reprovarAdocaoApi(id, motivo);
    setAdocoes((current) => upsert(current, adocao));
    return adocao;
  }, []);

  const avaliarAdocao = useCallback(async (
    id: string,
    decisao: 'APROVADA' | 'REPROVADA',
    motivo = '',
  ) => decisao === 'APROVADA'
    ? aprovarAdocao(id)
    : reprovarAdocao(id, motivo), [aprovarAdocao, reprovarAdocao]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((current) => [...current, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);
  const dismissToast = removeToast;

  const resolveConfirmation = useCallback((confirmed: boolean) => {
    const resolver = confirmationResolver.current;
    confirmationResolver.current = null;
    setConfirmDialog(null);
    resolver?.(confirmed);
  }, []);

  const requestConfirm = useCallback((request: ConfirmationRequest) => {
    confirmationResolver.current?.(false);
    setConfirmDialog(request);
    return new Promise<boolean>((resolve) => {
      confirmationResolver.current = resolve;
    });
  }, []);
  const requestConfirmation = requestConfirm;

  const value = useMemo<OngPetContextValue>(() => ({
    session,
    animais,
    itens,
    doacoes,
    adocoes,
    toasts,
    confirmDialog,
    login,
    cadastro,
    logout,
    listAnimais,
    fetchAnimais,
    getAnimal,
    loadAnimalById,
    saveAnimal,
    setAnimalStatus,
    listItens,
    fetchItens,
    getItem,
    saveItem,
    deleteItem,
    inativarItem,
    listDoacoes,
    fetchDoacoes,
    getDoacao,
    registrarDoacao,
    updateDoacaoStatus,
    avancarStatusDoacao,
    getDoacaoHistorico,
    listAdocoes,
    fetchAdocoes,
    solicitarAdocao,
    aprovarAdocao,
    reprovarAdocao,
    avaliarAdocao,
    addToast,
    removeToast,
    dismissToast,
    requestConfirm,
    requestConfirmation,
    resolveConfirmation,
  }), [
    session, animais, itens, doacoes, adocoes, toasts, confirmDialog, login, cadastro, logout,
    listAnimais, fetchAnimais, getAnimal, loadAnimalById, saveAnimal, setAnimalStatus, listItens,
    fetchItens, getItem, saveItem, deleteItem, inativarItem, listDoacoes, fetchDoacoes, getDoacao,
    registrarDoacao, updateDoacaoStatus, avancarStatusDoacao, getDoacaoHistorico, listAdocoes,
    fetchAdocoes, solicitarAdocao, aprovarAdocao, reprovarAdocao, avaliarAdocao, addToast,
    removeToast, dismissToast, requestConfirm, requestConfirmation, resolveConfirmation,
  ]);

  return <OngPetContext.Provider value={value}>{children}</OngPetContext.Provider>;
}

export function useOngPet(): OngPetContextValue {
  const context = useContext(OngPetContext);
  if (!context) {
    throw new Error('useOngPet deve ser usado dentro de OngPetProvider.');
  }
  return context;
}
