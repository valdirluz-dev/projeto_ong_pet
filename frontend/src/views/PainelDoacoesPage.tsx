'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { DoacaoStatusText } from '../components/StatusIndicator';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import type { StatusDoacao } from '../types/ongpet';
import {
  formatDataHora,
  formatStatusDoacao,
  formatUnidade,
  shortUuid,
} from '../utils/formatters';

export function PainelDoacoesPage() {
  const { session, listDoacoes, avancarStatusDoacao, requestConfirmation, addToast } = useOngPet();
  const [statusFilter, setStatusFilter] = useState<StatusDoacao | ''>('');
  const [alterandoId, setAlterandoId] = useState<string | null>(null);
  const doacoesQuery = useAsyncData(
    () => session?.usuario.perfil === 'GESTOR_ONG'
      ? listDoacoes({ status: statusFilter || undefined, size: 50 })
      : Promise.resolve({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 }),
    [session, listDoacoes, statusFilter],
  );
  const doacoes = doacoesQuery.data?.content ?? [];

  const handleAvancar = async (doacaoId: string, atual: StatusDoacao) => {
    const proximo: StatusDoacao | null =
      atual === 'RECEBIDA' ? 'EM_TRIAGEM' : atual === 'EM_TRIAGEM' ? 'DISTRIBUIDA' : null;
    if (!proximo) return;

    const confirmed = await requestConfirmation({
      title: `Avançar doação #${shortUuid(doacaoId)} para "${formatStatusDoacao(proximo)}"?`,
      description:
        'O fluxo logístico segue estritamente Recebida → Em triagem → Distribuída e não permite regressão.',
      confirmLabel: `Confirmar: ${formatStatusDoacao(proximo)}`,
    });
    if (!confirmed) return;

    try {
      setAlterandoId(doacaoId);
      await avancarStatusDoacao(doacaoId, proximo);
      addToast({
        type: 'success',
        title: 'Status atualizado',
        description: `Doação #${shortUuid(doacaoId)} agora está como ${formatStatusDoacao(proximo)}.`,
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        addToast({ type: 'error', title: 'Erro de transição', description: err.response.message });
      } else {
        addToast({ type: 'error', title: 'Erro', description: 'Não foi possível atualizar o status.' });
      }
    } finally {
      setAlterandoId(null);
      doacoesQuery.refetch();
    }
  };

  return (
    <PainelLayout
      breadcrumb="Doações"
      title="Gestão e triagem de doações"
      description="Avance as entregas registradas nas etapas sequenciais de triagem e distribuição."
    >
      <div className="mb-5 flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { value: '', label: 'Todas' },
          { value: 'RECEBIDA', label: 'Recebidas' },
          { value: 'EM_TRIAGEM', label: 'Em triagem' },
          { value: 'DISTRIBUIDA', label: 'Distribuídas' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatusFilter(tab.value as StatusDoacao | '')}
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

      {doacoesQuery.loading && <p className="mb-4 text-sm text-slate-500">Carregando doações...</p>}
      {doacoesQuery.error && <p role="alert" className="mb-4 text-sm text-red-700">{doacoesQuery.error.message}</p>}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {doacoesQuery.loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Carregando...</div>
        ) : doacoesQuery.error ? null : doacoes.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#0F2942]">
              Nenhuma doação encontrada com este filtro
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Código / Data</th>
                  <th className="py-3 px-4">Doador</th>
                  <th className="py-3 px-4">Itens</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {doacoes.map((d) => {
                  const proximo: StatusDoacao | null =
                    d.status === 'RECEBIDA'
                      ? 'EM_TRIAGEM'
                      : d.status === 'EM_TRIAGEM'
                      ? 'DISTRIBUIDA'
                      : null;
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-mono font-semibold text-[#0F2942]">
                          #{shortUuid(d.id)}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatDataHora(d.dataDoacao)}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0F2942]">
                          {d.doador?.nome || 'Apoiador'}
                        </p>
                        <p className="text-xs text-slate-500">{d.doador?.email}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 max-w-xs">
                        {d.itens
                          .map(
                            (it) =>
                              `${it.itemNome} (${it.quantidadeDoada} ${formatUnidade(it.unidadeMedida)})`,
                          )
                          .join(', ')}
                      </td>
                      <td className="py-3 px-4">
                        <DoacaoStatusText status={d.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/painel/doacoes/${d.id}`}
                            className="px-3 py-1.5 text-xs font-semibold text-[#0F2942] border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                          >
                            Detalhes
                          </Link>
                          {proximo && (
                            <button
                              type="button"
                              disabled={alterandoId === d.id}
                              onClick={() => handleAvancar(d.id, d.status)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap"
                            >
                              {alterandoId === d.id ? 'Atualizando...' : formatStatusDoacao(proximo)}
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PainelLayout>
  );
}
