'use client';

import React, { useState } from 'react';
import { Ban, CheckCircle2, Pencil, Plus } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatUnidade } from '../utils/formatters';

export function PainelItensPage() {
  const { listItens, inativarItem, requestConfirmation, addToast } = useOngPet();
  const [incluirInativos, setIncluirInativos] = useState(true);
  const [alterandoId, setAlterandoId] = useState<string | null>(null);
  const itensQuery = useAsyncData(() => listItens(incluirInativos), [listItens, incluirInativos]);
  const itens = itensQuery.data ?? [];

  const handleInativar = async (id: string, nome: string) => {
    const confirmed = await requestConfirmation({
      title: `Inativar "${nome}"?`,
      description:
        'O item deixará de aparecer na vitrine pública e não aceitará novas doações, preservando todo o histórico já registrado.',
      confirmLabel: 'Inativar item',
      tone: 'danger',
    });
    if (!confirmed) return;

    try {
      setAlterandoId(id);
      await inativarItem(id);
      addToast({
        type: 'info',
        title: 'Item inativado',
        description: `"${nome}" foi removido da vitrine pública.`,
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        addToast({ type: 'error', title: 'Erro', description: err.response.message });
      } else {
        addToast({ type: 'error', title: 'Erro', description: 'Não foi possível inativar o item.' });
      }
    } finally {
      setAlterandoId(null);
      itensQuery.refetch();
    }
  };

  return (
    <PainelLayout
      breadcrumb="Itens Necessários"
      title="Catálogo de itens necessários"
      description="Cadastre insumos prioritários, acompanhe metas de arrecadação e realize inativação lógica."
      primaryAction={
        <Link
          href="/painel/itens/novo"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Novo item
        </Link>
      }
    >
      <div className="mb-5 flex items-center justify-between">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={incluirInativos}
            onChange={(e) => setIncluirInativos(e.target.checked)}
            className="w-4 h-4 text-teal-700 border-slate-300 rounded focus:ring-teal-600"
          />
          Exibir itens inativos no catálogo
        </label>
        <span className="text-xs text-slate-500 tabular-nums">{itens.length} itens listados</span>
      </div>

      {itensQuery.loading && <p className="mb-4 text-sm text-slate-500">Carregando itens...</p>}
      {itensQuery.error && <p role="alert" className="mb-4 text-sm text-red-700">{itensQuery.error.message}</p>}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4 text-right">Arrecadado / Meta</th>
                <th className="py-3 px-4">Situação</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {itens.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-[#0F2942]">{item.nome}</td>
                  <td className="py-3 px-4 text-slate-600">{item.categoria || 'Geral'}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {item.quantidadeArrecadada} / {item.quantidadeNecessaria}{' '}
                    {formatUnidade(item.unidadeMedida)}
                  </td>
                  <td className="py-3 px-4">
                    {item.ativo ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                        Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/painel/itens/${item.id}/editar`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0F2942] border border-slate-300 hover:bg-slate-50 rounded-lg"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        Editar
                      </Link>
                      {item.ativo && (
                        <button
                          type="button"
                          disabled={alterandoId === item.id}
                          onClick={() => handleInativar(item.id, item.nome)}
                          className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-lg"
                        >
                          {alterandoId === item.id ? 'Inativando...' : 'Inativar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PainelLayout>
  );
}
