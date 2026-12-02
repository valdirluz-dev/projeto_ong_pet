'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Lock, Plus, Trash2 } from 'lucide-react';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatUnidade } from '../utils/formatters';

interface LinhaDoacao {
  rowKey: string;
  itemId: string;
  quantidade: string;
}

export function RegistrarDoacaoPage() {
  const { session, listItens, registrarDoacao, requestConfirmation, addToast } = useOngPet();
  const { query, navigate } = useRouter();
  const preselectedItemId = query.get('itemId') || '';

  const itensQuery = useAsyncData(() => listItens(false), [listItens]);
  const itensAtivos = useMemo(() => itensQuery.data ?? [], [itensQuery.data]);

  const [linhas, setLinhas] = useState<LinhaDoacao[]>(() => [
    {
      rowKey: 'row-1',
      itemId: preselectedItemId || itensAtivos[0]?.id || '',
      quantidade: '1',
    },
  ]);
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!linhas[0]?.itemId && itensAtivos[0]) {
      setLinhas((current) => current.map((linha, index) =>
        index === 0 ? { ...linha, itemId: itensAtivos[0].id } : linha,
      ));
    }
  }, [itensAtivos, linhas]);

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <Lock className="w-8 h-8 text-[#0F2942] mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#0F2942]">Entre como Apoiador para doar</h1>
          <p className="text-sm text-slate-600 mt-2">
            Você precisa estar autenticado para registrar os itens e acompanhar a entrega no abrigo.
          </p>
          <Link
            href={`/login?redirect=${encodeURIComponent(
              preselectedItemId ? `/doar?itemId=${preselectedItemId}` : '/doar',
            )}`}
            className="mt-6 inline-flex px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Entrar para registrar doação
          </Link>
        </div>
      </div>
    );
  }

  if (session.usuario.perfil !== 'APOIADOR') {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#0F2942]">Ação exclusiva de Apoiadores</h1>
          <p className="text-sm text-slate-600 mt-2">
            Como Gestor, você acompanha e avança a triagem das doações pelo painel administrativo.
          </p>
          <Link
            href="/painel/doacoes"
            className="mt-6 inline-flex px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Ir para painel de doações
          </Link>
        </div>
      </div>
    );
  }

  const adicionarLinha = () => {
    const usados = new Set(linhas.map((l) => l.itemId));
    const proximo = itensAtivos.find((it) => !usados.has(it.id)) || itensAtivos[0];
    setLinhas((prev) => [
      ...prev,
      {
        rowKey: `row-${Date.now()}-${prev.length}`,
        itemId: proximo?.id || '',
        quantidade: '1',
      },
    ]);
  };

  const removerLinha = (rowKey: string) => {
    setLinhas((prev) => prev.filter((l) => l.rowKey !== rowKey));
  };

  const atualizarLinha = (rowKey: string, patch: Partial<LinhaDoacao>) => {
    setLinhas((prev) => prev.map((l) => (l.rowKey === rowKey ? { ...l, ...patch } : l)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    const payload = linhas.map((l) => ({
      itemId: l.itemId,
      quantidade: Number(l.quantidade),
    }));

    const confirmed = await requestConfirmation({
      title: 'Confirmar registro de doação?',
      description:
        'Sua doação será registrada com status "Recebida" para triagem e conferência da equipe do abrigo.',
      confirmLabel: 'Confirmar doação',
      cancelLabel: 'Revisar itens',
    });
    if (!confirmed) return;

    try {
      setSubmitting(true);
      const criada = await registrarDoacao(payload);
      addToast({
        type: 'success',
        title: 'Doação registrada',
        description: 'Acompanhe as etapas de triagem e distribuição nos detalhes da entrega.',
      });
      navigate(`/minhas-doacoes/${criada.id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        const detalhes = err.response.erros?.map((x) => x.mensagem).join(' ');
        setErro(detalhes || err.response.message);
      } else {
        setErro('Erro ao registrar doação.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
          Registrar doação de insumos
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          Selecione os itens ativos da lista de necessidades e informe as quantidades doadas.
        </p>

        {erro && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{erro}</span>
          </div>
        )}

        {itensQuery.loading ? (
          <p className="mt-6 text-sm text-slate-500">Carregando itens disponíveis...</p>
        ) : itensQuery.error ? (
          <p role="alert" className="mt-6 text-sm text-red-700">{itensQuery.error.message}</p>
        ) : itensAtivos.length === 0 ? (
          <div className="mt-6 p-6 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
            Não há itens ativos no catálogo de necessidades no momento.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-3">
              {linhas.map((linha, idx) => {
                const itemSelecionado = itensAtivos.find((it) => it.id === linha.itemId);
                return (
                  <div
                    key={linha.rowKey}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                  >
                    <div className="sm:col-span-7">
                      <label
                        htmlFor={`item-select-${linha.rowKey}`}
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Item #{idx + 1}
                      </label>
                      <select
                        id={`item-select-${linha.rowKey}`}
                        value={linha.itemId}
                        onChange={(e) => atualizarLinha(linha.rowKey, { itemId: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                      >
                        {itensAtivos.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.nome} ({it.unidadeMedida})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`qtd-input-${linha.rowKey}`}
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Quantidade ({itemSelecionado ? formatUnidade(itemSelecionado.unidadeMedida) : ''})
                      </label>
                      <input
                        id={`qtd-input-${linha.rowKey}`}
                        type="number"
                        step="0.5"
                        min="0.5"
                        required
                        value={linha.quantidade}
                        onChange={(e) =>
                          atualizarLinha(linha.rowKey, { quantidade: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                      />
                    </div>

                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="button"
                        disabled={linhas.length === 1}
                        onClick={() => removerLinha(linha.rowKey)}
                        aria-label={`Remover item ${idx + 1}`}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-red-700 border border-red-200 bg-white hover:bg-red-50 rounded-lg disabled:opacity-40 w-full sm:w-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="sm:sr-only">Remover</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={adicionarLinha}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F2942] border border-slate-300 bg-white hover:bg-slate-50 rounded-lg"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Adicionar outro item
              </button>

              <div className="flex items-center gap-3">
                <Link
                  href="/necessidades"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#0F2942]"
                >
                  Cancelar
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  {submitting ? 'Registrando...' : 'Registrar doação'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
