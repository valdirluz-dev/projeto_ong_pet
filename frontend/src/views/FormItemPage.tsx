'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import type { UnidadeMedida } from '../types/ongpet';

export function FormItemPage({ editingId }: { editingId?: string }) {
  const { getItem, saveItem, addToast } = useOngPet();
  const { navigate } = useRouter();
  const itemQuery = useAsyncData(
    () => editingId ? getItem(editingId) : Promise.resolve(null),
    [editingId, getItem],
  );
  const existing = itemQuery.data;

  const [nome, setNome] = useState(existing?.nome ?? '');
  const [categoria, setCategoria] = useState(existing?.categoria ?? 'Alimentação');
  const [quantidadeNecessaria, setQuantidadeNecessaria] = useState(
    existing ? String(existing.quantidadeNecessaria) : '20',
  );
  const [unidadeMedida, setUnidadeMedida] = useState<UnidadeMedida>(
    existing?.unidadeMedida ?? 'KG',
  );
  const [ativo, setAtivo] = useState<boolean>(existing?.ativo ?? true);
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setNome(existing.nome);
    setCategoria(existing.categoria ?? '');
    setQuantidadeNecessaria(String(existing.quantidadeNecessaria));
    setUnidadeMedida(existing.unidadeMedida);
    setAtivo(existing.ativo);
  }, [existing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSubmitting(true);

    try {
      const saved = await saveItem(
        {
          nome,
          categoria: categoria.trim() || null,
          quantidadeNecessaria: Number(quantidadeNecessaria),
          unidadeMedida,
          ativo: editingId ? ativo : true,
        },
        editingId,
      );
      addToast({
        type: 'success',
        title: editingId ? 'Item atualizado' : 'Item cadastrado',
        description: `"${saved.nome}" foi salvo no catálogo.`,
      });
      navigate('/painel/itens');
    } catch (err) {
      if (err instanceof ApiClientError) {
        const detalhes = err.response.erros?.map((x) => x.mensagem).join(' ');
        setErro(detalhes || err.response.message);
      } else {
        setErro('Erro ao salvar item.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (editingId && itemQuery.loading) {
    return <p className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-slate-500">Carregando item...</p>;
  }
  if (editingId && itemQuery.error) {
    return <p role="alert" className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-red-700">{itemQuery.error.message}</p>;
  }

  return (
    <PainelLayout
      breadcrumb={editingId ? 'Itens / Editar' : 'Itens / Novo'}
      title={editingId ? `Editar item: ${existing?.nome || ''}` : 'Novo item necessário'}
      description="Defina o insumo, a quantidade necessária e a unidade padrão de recebimento (KG, L ou UN)."
      primaryAction={
        <Link
          href="/painel/itens"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Voltar
        </Link>
      }
    >
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-2xl">
        {erro && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="it-nome" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nome do item *
            </label>
            <input
              id="it-nome"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Ração Seca Filhotes"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label htmlFor="it-categoria" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Categoria
            </label>
            <input
              id="it-categoria"
              type="text"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              placeholder="Ex.: Alimentação, Higiene e Limpeza, Saúde e Farmácia"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="it-qtd" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantidade necessária *
              </label>
              <input
                id="it-qtd"
                type="number"
                step="0.5"
                min="0.5"
                required
                value={quantidadeNecessaria}
                onChange={(e) => setQuantidadeNecessaria(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label htmlFor="it-unidade" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Unidade de medida *
              </label>
              <select
                id="it-unidade"
                value={unidadeMedida}
                onChange={(e) => setUnidadeMedida(e.target.value as UnidadeMedida)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="KG">Quilogramas (KG)</option>
                <option value="L">Litros (L)</option>
                <option value="UN">Unidades (UN)</option>
              </select>
            </div>
          </div>

          {editingId && (
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={ativo}
                onChange={(e) => setAtivo(e.target.checked)}
                className="w-4 h-4 text-teal-700 border-slate-300 rounded focus:ring-teal-600"
              />
              Item ativo na vitrine pública (aceitando novas doações)
            </label>
          )}

          <div className="pt-3 flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              {submitting ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar item'}
            </button>
            <Link
              href="/painel/itens"
              className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </PainelLayout>
  );
}
