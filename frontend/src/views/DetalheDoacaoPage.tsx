'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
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

const ETAPAS: StatusDoacao[] = ['RECEBIDA', 'EM_TRIAGEM', 'DISTRIBUIDA'];

export function DetalheDoacaoPage({
  id,
  painelMode = false,
}: {
  id: string;
  painelMode?: boolean;
}) {
  const { session, getDoacao, avancarStatusDoacao, requestConfirmation, addToast } = useOngPet();
  const doacaoQuery = useAsyncData(() => getDoacao(id), [getDoacao, id]);
  const doacao = doacaoQuery.data;
  const [submitting, setSubmitting] = useState(false);

  const backHref = painelMode ? '/painel/doacoes' : '/minhas-doacoes';

  if (doacaoQuery.loading) {
    return <p className="mx-auto max-w-xl px-4 py-14 text-center text-sm text-slate-500">Carregando doação...</p>;
  }

  if (!doacao) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#0F2942]">Registro não encontrado</h1>
          <p className="text-sm text-slate-600 mt-2">
            {doacaoQuery.error?.message || 'Esta doação não existe ou não pertence à sua conta.'}
          </p>
          <Link
            href={backHref}
            className="mt-6 inline-flex px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Voltar
          </Link>
        </div>
      </div>
    );
  }

  const isGestor = session?.usuario.perfil === 'GESTOR_ONG';
  const currentStepIdx = ETAPAS.indexOf(doacao.status);
  const proximoStatus: StatusDoacao | null =
    doacao.status === 'RECEBIDA'
      ? 'EM_TRIAGEM'
      : doacao.status === 'EM_TRIAGEM'
      ? 'DISTRIBUIDA'
      : null;

  const handleAvancar = async () => {
    if (!proximoStatus) return;
    const confirmed = await requestConfirmation({
      title: `Avançar doação para "${formatStatusDoacao(proximoStatus)}"?`,
      description:
        'A alteração de status será registrada permanentemente na linha do tempo de auditoria.',
      confirmLabel: `Marcar como ${formatStatusDoacao(proximoStatus)}`,
    });
    if (!confirmed) return;

    try {
      setSubmitting(true);
      await avancarStatusDoacao(doacao.id, proximoStatus);
      addToast({
        type: 'success',
        title: 'Status atualizado',
        description: `Doação #${shortUuid(doacao.id)} avançou para ${formatStatusDoacao(proximoStatus)}.`,
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        addToast({ type: 'error', title: 'Operação bloqueada', description: err.response.message });
      } else {
        addToast({ type: 'error', title: 'Erro', description: 'Não foi possível atualizar o status.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-10">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2942] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar para {painelMode ? 'doações do painel' : 'minhas doações'}
      </Link>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono text-slate-500">ID {doacao.id}</p>
            <h1 className="text-2xl font-extrabold text-[#0F2942] mt-1">
              Doação #{shortUuid(doacao.id)}
            </h1>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              Registrada em {formatDataHora(doacao.dataDoacao)}
              {isGestor && doacao.doador && (
                <>
                  {' '}
                  <span aria-hidden="true">·</span> Doador: <strong>{doacao.doador.nome}</strong> (
                  {doacao.doador.email})
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <DoacaoStatusText status={doacao.status} />
            {isGestor && proximoStatus && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleAvancar}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
              >
                {submitting ? 'Atualizando...' : `Avançar para ${formatStatusDoacao(proximoStatus)}`}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* 3-Step Horizontal Logistics Progress */}
        <div className="mt-6">
          <h2 className="text-xs font-semibold text-slate-500 mb-3">Progresso logístico</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ETAPAS.map((etapa, idx) => {
              const concluida = idx <= currentStepIdx;
              return (
                <div
                  key={etapa}
                  className={`p-3.5 rounded-lg border flex items-center gap-2.5 ${
                    concluida
                      ? 'bg-teal-50/60 border-teal-200 text-[#0F2942]'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  {concluida ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs font-semibold">{formatStatusDoacao(etapa)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Donated Items Table */}
        <div className="mt-8">
          <h2 className="text-sm font-bold text-[#0F2942] mb-3">Itens da doação</h2>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Item</th>
                  <th className="py-2.5 px-4 text-right">Quantidade doada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {doacao.itens.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-medium text-[#0F2942]">{it.itemNome}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {it.quantidadeDoada} {formatUnidade(it.unidadeMedida)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit History Timeline (doacao_historico) */}
        <div className="mt-8">
          <h2 className="text-sm font-bold text-[#0F2942] mb-3">
            Histórico auditado de status
          </h2>
          <ol className="border border-slate-200 rounded-lg divide-y divide-slate-200">
            {doacao.historico.map((h) => (
              <li
                key={h.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0F2942]">
                    {formatStatusDoacao(h.status)}
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                  {formatDataHora(h.alteradoEm)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
