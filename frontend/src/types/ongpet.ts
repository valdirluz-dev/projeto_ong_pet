export type PerfilUsuario = 'GESTOR_ONG' | 'APOIADOR';

export type PorteAnimal = 'PEQUENO' | 'MEDIO' | 'GRANDE';

export type StatusAnimal = 'DISPONIVEL' | 'EM_PROCESSO' | 'ADOTADO';

export type StatusAdocao = 'PENDENTE' | 'APROVADA' | 'REPROVADA';

export type StatusDoacao = 'RECEBIDA' | 'EM_TRIAGEM' | 'DISTRIBUIDA';

export type UnidadeMedida = 'KG' | 'L' | 'UN';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senhaHash: string;
  perfil: PerfilUsuario;
  createdAt: string;
}

export interface UsuarioPublico {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}

export interface AuthSession {
  usuario: UsuarioPublico;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface Animal {
  id: string;
  nome: string;
  especie: string;
  raca: string | null;
  idadeMeses: number | null;
  porte: PorteAnimal;
  condicaoSaude: string | null;
  status: StatusAnimal;
  fotos: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ItemNecessario {
  id: string;
  nome: string;
  categoria: string | null;
  quantidadeNecessaria: number;
  quantidadeArrecadada: number;
  unidadeMedida: UnidadeMedida;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ItemDoacao {
  id: string;
  doacaoId: string;
  itemId: string;
  itemNome: string;
  unidadeMedida: UnidadeMedida;
  quantidadeDoada: number;
}

export interface DoacaoHistorico {
  id: string;
  doacaoId: string;
  statusAnterior: StatusDoacao | null;
  statusNovo: StatusDoacao;
  alteradoPorId: string;
  alteradoPorNome: string;
  dataAlteracao: string;
}

export interface Doacao {
  id: string;
  doadorId: string;
  doador?: UsuarioPublico;
  status: StatusDoacao;
  dataDoacao: string;
  itens: ItemDoacao[];
  historico: DoacaoHistorico[];
}

export interface Adocao {
  id: string;
  adotanteId: string;
  adotante?: UsuarioPublico;
  animalId: string;
  animal: {
    id: string;
    nome: string;
    especie: string;
    raca: string | null;
    porte: PorteAnimal;
    status: StatusAnimal;
    fotoPrincipal: string | null;
  };
  observacao?: string;
  status: StatusAdocao;
  dataSolicitacao: string;
  dataDecisao?: string;
}

export interface ApiFieldError {
  campo: string;
  mensagem: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  erros?: ApiFieldError[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
