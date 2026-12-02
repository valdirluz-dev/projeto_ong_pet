import {
  alterarStatusAnimalApi,
  buscarAnimalPorIdApi,
  listarAnimaisApi,
  salvarAnimalApi,
  type AnimalFilterParams,
  type SaveAnimalInput,
} from '../services/animaisService';
import {
  api,
  ApiClientError,
  buildAuthSessionFromLogin,
  readStoredSession,
  writeStoredSession,
  type LoginApiResponse,
} from '../services/api';
import type { Animal, AuthSession, PageResponse, PerfilUsuario, StatusAnimal } from '../types/ongpet';

export { ApiClientError };

export interface CadastroInput {
  nome: string;
  email: string;
  senha: string;
  perfil: PerfilUsuario;
  codigoConvite?: string;
}

// Dentro do provedor OngPetProvider:
const [session, setSession] = useState<AuthSession | null>(() => readStoredSession());
const [animais, setAnimais] = useState<Animal[]>([]);

const syncSession = useCallback((nextSession: AuthSession | null) => {
  writeStoredSession(nextSession);
  setSession(nextSession);
}, []);

const login = useCallback(
    async (email: string, senha: string): Promise<AuthSession> => {
      const data = await api.post<LoginApiResponse>(
          '/v1/auth/login',
          { email: email.trim(), senha },
          { auth: false, skipRefresh: true }
      );
      const nextSession = buildAuthSessionFromLogin(data);
      syncSession(nextSession);
      return nextSession;
    },
    [syncSession]
);

const cadastro = useCallback(
    async (input: CadastroInput): Promise<AuthSession> => {
      await api.post(
          '/v1/auth/cadastro',
          {
            nome: input.nome.trim(),
            email: input.email.trim(),
            senha: input.senha,
            perfil: input.perfil,
            ...(input.codigoConvite?.trim()
                ? { codigoConvite: input.codigoConvite.trim() }
                : {}),
          },
          { auth: false, skipRefresh: true }
      );

      return login(input.email, input.senha);
    },
    [login]
);

const logout = useCallback(() => {
  syncSession(null);
}, [syncSession]);

const fetchAnimais = useCallback(
    async (params: AnimalFilterParams = {}): Promise<PageResponse<Animal>> => {
      const pageData = await listarAnimaisApi(params);
      setAnimais((prev) => {
        const byId = new Map(prev.map((item) => [item.id, item]));
        for (const item of pageData.content) {
          byId.set(item.id, item);
        }
        return Array.from(byId.values());
      });
      return pageData;
    },
    []
);

const getAnimal = useCallback(
    (id: string): Animal | undefined => {
      return animais.find((a) => a.id === id);
    },
    [animais]
);

const loadAnimalById = useCallback(async (id: string): Promise<Animal> => {
  const animal = await buscarAnimalPorIdApi(id);
  setAnimais((prev) => {
    const exists = prev.some((item) => item.id === animal.id);
    return exists
        ? prev.map((item) => (item.id === animal.id ? animal : item))
        : [animal, ...prev];
  });
  return animal;
}, []);

const saveAnimal = useCallback(async (input: SaveAnimalInput): Promise<Animal> => {
  const saved = await salvarAnimalApi(input);
  setAnimais((prev) => {
    const exists = prev.some((item) => item.id === saved.id);
    return exists
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...prev];
  });
  return saved;
}, []);

const setAnimalStatus = useCallback(
    async (id: string, status: StatusAnimal): Promise<Animal> => {
      const updated = await alterarStatusAnimalApi(id, status);
      setAnimais((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
      );
      return updated;
    },
    []
);

useEffect(() => {
  void fetchAnimais({ page: 0, size: 12 }).catch(() => {
    // Erros de rede são tratados nos componentes ao exibir estado/toast
  });
}, [fetchAnimais]);