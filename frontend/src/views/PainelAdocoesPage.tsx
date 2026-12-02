'use client';

import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { ResilientImage } from '../components/ResilientImage';
import { AdocaoStatusText } from '../components/StatusIndicator';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { useAsyncData } from '../hooks/useAsyncData';
import type { StatusAdocao } from '../types/ongpet';
import { formatDataHora, shortUuid } from '../utils/formatters';

export function PainelAdocoesPage() {
  const { session, listAdocoes, avaliarAdocao, requestConfirmation, addToast } = useOngPet();
  const [statusFilter, setStatusFilter] = useState<StatusAdocao | ''>('');
  const [alterandoId, setAlterandoId] = useState<string | null>(null);
  const adocoesQuery = useAsyncData(
    () => session?.usuario.perfil === 'GESTOR_ONG'
      ? listAdocoes({ status: statusFilter || undefined, size: 50 })
      : Promise.resolve({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 }),
    [session, listAdocoes, statusFilter],
  );
  const adocoes = adocoesQuery.data?.content ?? [];

  const handleAvaliar = async (
    adocaoId: string,
    animalNome: string,
    decisao: 'APROVADA' | 'REPROVADA',
  ) => {
    const aprovar = decisao === 'APROVADA';
    const confirmed = await requestConfirmation({
      title: aprovar
        ? `Aprovar adoção de ${animalNome}?`
        : `Reprovar solicitação de ${animalNome}?`,
      description: aprovar
        ? 'O animal passará automaticamente para o status "Adotado" e deixará de receber solicitações.'
        : 'A solicitação será marcada como Reprovada e o animal voltará para "Disponível" na vitrine pública.',
      confirmLabel: aprovar ? 'Aprovar adoção' : 'Reprovar pedido',
      tone: aprovar ? 'primary' : 'danger',
    });
    if (!confirmed) return;

    const motivo = aprovar ? '' : window.prompt(`Motivo para reprovar a solicitação de ${animalNome}:`);
    if (motivo === null) return;

    try {
      setAlterandoId(adocaoId);
      await avaliarAdocao(adocaoId, decisao, motivo);
      addToast({
        type: 'success',
        title: aprovar ? 'Adoção aprovada' : 'Solicitação reprovada',
        description: aprovar
          ? `${animalNome} foi marcado como Adotado.`
          : `${animalNome} voltou para a vitrine como Disponível.`,
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        addToast({ type: 'error', title: 'Erro na avaliação', description: err.response.message });
      } else {
        addToast({ type: 'error', title: 'Erro', description: 'Não foi possível atualizar a solicitação.' });
      }
    } finally {
      setAlterandoId(null);
      adocoesQuery.refetch();
    }
  };

  return (
    <PainelLayout
      breadcrumb="Solicitações de Adoção"
      title="Solicitações de adoção"
      description="Avalie pedidos pendentes e atualize automaticamente a disponibilidade dos animais na vitrine."
    >
      <div className="mb-5 flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { value: '', label: 'Todas' },
          { value: 'PENDENTE', label: 'Pendentes' },
          { value: 'APROVADA', label: 'Aprovadas' },
          { value: 'REPROVADA', label: 'Reprovadas' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatusFilter(tab.value as StatusAdocao | '')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === tab.value
                ? 'bg-white text-[#0F2942] shadow-sm'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {adocoesQuery.loading ? (
        <p className="mb-4 text-sm text-slate-500">Carregando solicitações...</p>
      ) : adocoesQuery.error ? (
        <p role="alert" className="mb-4 text-sm text-red-700">{adocoesQuery.error.message}</p>
      ) : adocoes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-[#0F2942]">
            Nenhuma solicitação encontrada nesta visão
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {adocoes.map((ad) => (
            <article
              key={ad.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-16 h-14 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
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
                    <span aria-hidden="true">·</span> Solicitante:{' '}
                    <strong>{ad.adotante?.nome || 'Apoiador'}</strong> ({ad.adotante?.email}){' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{formatDataHora(ad.dataSolicitacao)}</span>
                  </p>
                </div>
              </div>

              {ad.status === 'PENDENTE' && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={alterandoId === ad.id}
                    onClick={() => handleAvaliar(ad.id, ad.animal.nome, 'REPROVADA')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 border border-red-200 bg-white hover:bg-red-50 rounded-lg whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Reprovar
                  </button>
                  <button
                    type="button"
                    disabled={alterandoId === ad.id}
                    onClick={() => handleAvaliar(ad.id, ad.animal.nome, 'APROVADA')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Aprovar adoção
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </PainelLayout>
  );
}
