'use client';

import React from 'react';
import { ArrowRight, Lock, Plus } from 'lucide-react';
import { DoacaoStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatDataHora, formatUnidade, shortUuid } from '../utils/formatters';

export function MinhasDoacoesPage() {
  const { session, listDoacoes } = useOngPet();
  const doacoesQuery = useAsyncData(
    () => session ? listDoacoes({ size: 50 }) : Promise.resolve({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 }),
    [session, listDoacoes],
  );
  const doacoes = doacoesQuery.data?.content ?? [];

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <Lock className="w-8 h-8 text-[#0F2942] mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#0F2942]">Acesse sua conta</h1>
          <p className="text-sm text-slate-600 mt-2">
            Entre como Apoiador para acompanhar o rastreamento das suas doações.
          </p>
          <Link
            href="/login?redirect=/minhas-doacoes"
            className="mt-6 inline-flex px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Entrar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
            Minhas doações
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Histórico completo das entregas registradas e sua evolução logística na ONG.
          </p>
        </div>
        <Link
          href="/doar"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Nova doação
        </Link>
      </div>

      {doacoesQuery.loading ? (
        <p className="mt-8 text-sm text-slate-500">Carregando doações...</p>
      ) : doacoesQuery.error ? (
        <p role="alert" className="mt-8 text-sm text-red-700">{doacoesQuery.error.message}</p>
      ) : doacoes.length === 0 ? (
        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-lg font-bold text-[#0F2942]">Você ainda não registrou doações</h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Consulte as necessidades prioritárias do abrigo e contribua com ração, higiene ou medicamentos.
          </p>
          <Link
            href="/necessidades"
            className="mt-6 inline-flex px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Ver necessidades da ONG
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {doacoes.map((d) => (
            <article
              key={d.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-base font-bold text-[#0F2942] font-mono">
                    Doação #{shortUuid(d.id)}
                  </h2>
                  <DoacaoStatusText status={d.status} />
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Registrada em <span className="tabular-nums">{formatDataHora(d.dataDoacao)}</span>{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="tabular-nums">{d.itens.length}</span>{' '}
                  {d.itens.length === 1 ? 'tipo de item' : 'tipos de itens'}
                </p>
                <p className="text-sm text-slate-700 mt-2">
                  {d.itens
                    .map(
                      (it) =>
                        `${it.itemNome} (${it.quantidadeDoada} ${formatUnidade(it.unidadeMedida)})`,
                    )
                    .join(' · ')}
                </p>
              </div>

              <Link
                href={`/minhas-doacoes/${d.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F2942] border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
              >
                Rastrear etapas
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
