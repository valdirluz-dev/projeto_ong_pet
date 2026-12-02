'use client';

import React from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { AdocaoStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatDataHora, formatPorte, shortUuid } from '../utils/formatters';

export function MinhasAdocoesPage() {
  const { session, listAdocoes } = useOngPet();
  const adocoesQuery = useAsyncData(
    () => session ? listAdocoes({ size: 50 }) : Promise.resolve({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 }),
    [session, listAdocoes],
  );
  const adocoes = adocoesQuery.data?.content ?? [];

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <Lock className="w-8 h-8 text-[#0F2942] mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#0F2942]">Acesse sua conta</h1>
          <p className="text-sm text-slate-600 mt-2">
            Entre como Apoiador para acompanhar o andamento das suas solicitações de adoção.
          </p>
          <Link
            href="/login?redirect=/minhas-adocoes"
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
            Minhas solicitações de adoção
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Acompanhe em tempo real a avaliação da equipe da ONG para cada pedido enviado.
          </p>
        </div>
        <Link
          href="/animais"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
        >
          Explorar vitrine
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {adocoesQuery.loading ? (
        <p className="mt-8 text-sm text-slate-500">Carregando solicitações...</p>
      ) : adocoesQuery.error ? (
        <p role="alert" className="mt-8 text-sm text-red-700">{adocoesQuery.error.message}</p>
      ) : adocoes.length === 0 ? (
        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-lg font-bold text-[#0F2942]">Nenhuma solicitação enviada ainda</h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Visite a vitrine pública, consulte a ficha médica de um animal disponível e envie seu primeiro pedido.
          </p>
          <Link
            href="/animais"
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Ver animais disponíveis
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {adocoes.map((ad) => (
            <article
              key={ad.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  <ResilientImage
                    src={ad.animal.fotoPrincipal}
                    alt={ad.animal.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-base font-bold text-[#0F2942]">{ad.animal.nome}</h2>
                    <AdocaoStatusText status={ad.status} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Pedido <span className="font-mono">#{shortUuid(ad.id)}</span>{' '}
                    <span aria-hidden="true">·</span> {ad.animal.especie}{' '}
                    <span aria-hidden="true">·</span> {formatPorte(ad.animal.porte)}{' '}
                    <span aria-hidden="true">·</span> Enviado em{' '}
                    <span className="tabular-nums">{formatDataHora(ad.dataSolicitacao)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href={`/animais/${ad.animalId}`}
                  className="px-3.5 py-2 text-xs font-semibold text-[#0F2942] border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                >
                  Ver ficha do animal
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
