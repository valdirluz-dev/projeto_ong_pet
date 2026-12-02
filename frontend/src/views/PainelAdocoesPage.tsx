'use client';

import React, { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { ResilientImage } from '../components/ResilientImage';
import { AdocaoStatusText } from '../components/StatusIndicator';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import type { StatusAdocao } from '../types/ongpet';
import { formatDataHora, shortUuid } from '../utils/formatters';

export function PainelAdocoesPage() {
  const { session, listAdocoes, avaliarAdocao, requestConfirmation, addToast } = useOngPet();
  const [statusFilter, setStatusFilter] = useState<StatusAdocao | ''>('');

  const adocoes = useMemo(() => {
    if (session?.usuario.perfil !== 'GESTOR_ONG') return [];
    return listAdocoes({ status: statusFilter || undefined, size: 50 }).content;
  }, [session, listAdocoes, statusFilter]);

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

    try {
      avaliarAdocao(adocaoId, decisao);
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
      }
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

      {adocoes.length === 0 ? (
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
                  {ad.observacao && (
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">{ad.observacao}</p>
                  )}
                </div>
              </div>

              {ad.status === 'PENDENTE' && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAvaliar(ad.id, ad.animal.nome, 'REPROVADA')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 border border-red-200 bg-white hover:bg-red-50 rounded-lg whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Reprovar
                  </button>
                  <button
                    type="button"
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
