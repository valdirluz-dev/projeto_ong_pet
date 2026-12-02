import React from 'react';
import {
  CheckCircle2,
  Clock,
  HeartHandshake,
  PackageCheck,
  SearchCheck,
  XCircle,
} from 'lucide-react';
import type { StatusAdocao, StatusAnimal, StatusDoacao } from '../types/ongpet';
import {
  formatStatusAdocao,
  formatStatusAnimal,
  formatStatusDoacao,
} from '../utils/formatters';

export function AnimalStatusText({ status }: { status: StatusAnimal }) {
  if (status === 'DISPONIVEL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {formatStatusAnimal(status)}
      </span>
    );
  }
  if (status === 'EM_PROCESSO') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {formatStatusAnimal(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
      <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {formatStatusAnimal(status)}
    </span>
  );
}

export function AdocaoStatusText({ status }: { status: StatusAdocao }) {
  if (status === 'APROVADA') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {formatStatusAdocao(status)}
      </span>
    );
  }
  if (status === 'PENDENTE') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {formatStatusAdocao(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {formatStatusAdocao(status)}
    </span>
  );
}

export function DoacaoStatusText({ status }: { status: StatusDoacao }) {
  if (status === 'DISTRIBUIDA') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 whitespace-nowrap">
        <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {formatStatusDoacao(status)}
      </span>
    );
  }
  if (status === 'EM_TRIAGEM') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <SearchCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {formatStatusDoacao(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {formatStatusDoacao(status)}
    </span>
  );
}
