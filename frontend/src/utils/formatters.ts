import type {
  PorteAnimal,
  StatusAdocao,
  StatusAnimal,
  StatusDoacao,
  UnidadeMedida,
} from '../types/ongpet';

export function formatIdade(meses: number | null): string {
  if (meses === null || meses === undefined) return 'Idade não informada';
  if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  if (resto === 0) return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  return `${anos} ${anos === 1 ? 'ano' : 'anos'} e ${resto} ${resto === 1 ? 'mês' : 'meses'}`;
}

export function formatPorte(porte: PorteAnimal): string {
  switch (porte) {
    case 'PEQUENO':
      return 'Porte Pequeno';
    case 'MEDIO':
      return 'Porte Médio';
    case 'GRANDE':
      return 'Porte Grande';
  }
}

export function formatStatusAnimal(status: StatusAnimal): string {
  switch (status) {
    case 'DISPONIVEL':
      return 'Disponível';
    case 'EM_PROCESSO':
      return 'Em processo';
    case 'ADOTADO':
      return 'Adotado';
  }
}

export function formatStatusAdocao(status: StatusAdocao): string {
  switch (status) {
    case 'PENDENTE':
      return 'Pendente';
    case 'APROVADA':
      return 'Aprovada';
    case 'REPROVADA':
      return 'Reprovada';
  }
}

export function formatStatusDoacao(status: StatusDoacao): string {
  switch (status) {
    case 'RECEBIDA':
      return 'Recebida';
    case 'EM_TRIAGEM':
      return 'Em triagem';
    case 'DISTRIBUIDA':
      return 'Distribuída';
  }
}

export function formatUnidade(unidade: UnidadeMedida): string {
  switch (unidade) {
    case 'KG':
      return 'kg';
    case 'L':
      return 'L';
    case 'UN':
      return 'un.';
  }
}

export function formatData(iso: string | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDataHora(iso: string | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function shortUuid(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
