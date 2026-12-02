'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, Package } from 'lucide-react';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatUnidade } from '../utils/formatters';

export function NecessidadesPage() {
  const { listItens, session } = useOngPet();
  const itensQuery = useAsyncData(() => listItens(false), [listItens]);
  const itensAtivos = itensQuery.data ?? [];
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('Todas');

  const categorias = useMemo(() => {
    const set = new Set<string>();
    itensAtivos.forEach((it) => {
      if (it.categoria) set.add(it.categoria);
    });
    return ['Todas', ...Array.from(set)];
  }, [itensAtivos]);

  const itensFiltrados = useMemo(() => {
    if (categoriaSelecionada === 'Todas') return itensAtivos;
    return itensAtivos.filter((it) => it.categoria === categoriaSelecionada);
  }, [itensAtivos, categoriaSelecionada]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0F2942] tracking-tight">
            Necessidades da ONG
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Catálogo atualizado dos insumos essenciais para alimentação, higiene e cuidados veterinários.
          </p>
        </div>

        {session?.usuario.perfil === 'GESTOR_ONG' ? (
          <Link
            href="/painel/itens"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Gerenciar catálogo no painel
          </Link>
        ) : (
          <Link
            href="/doar"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Registrar doação
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Category Segmented Control */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {categorias.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoriaSelecionada(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              categoriaSelecionada === cat
                ? 'bg-white text-[#0F2942] shadow-sm'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {itensQuery.loading ? (
        <p className="mt-8 text-sm text-slate-500">Carregando necessidades...</p>
      ) : itensQuery.error ? (
        <p role="alert" className="mt-8 text-sm text-red-700">{itensQuery.error.message}</p>
      ) : itensFiltrados.length === 0 ? (
        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Package className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#0F2942]">Nenhum item ativo nesta categoria</h2>
          <p className="text-sm text-slate-600 mt-1">
            Selecione outra categoria ou consulte todos os insumos necessários.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {itensFiltrados.map((item) => {
            const pct = Math.min(
              100,
              Math.round((item.quantidadeArrecadada / item.quantidadeNecessaria) * 100),
            );
            const falta = Math.max(0, Number((item.quantidadeNecessaria - item.quantidadeArrecadada).toFixed(2)));
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {item.categoria || 'Geral'} <span aria-hidden="true">·</span> Unidade:{' '}
                    {item.unidadeMedida}
                  </p>
                  <h2 className="mt-1.5 text-lg font-bold text-[#0F2942]">{item.nome}</h2>

                  <div className="mt-5">
                    <div className="flex items-baseline justify-between text-xs mb-1.5">
                      <span className="text-slate-600">
                        Recebido:{' '}
                        <strong className="font-mono tabular-nums text-[#0F2942]">
                          {item.quantidadeArrecadada} {formatUnidade(item.unidadeMedida)}
                        </strong>
                      </span>
                      <span className="font-mono tabular-nums text-slate-600">
                        Meta: {item.quantidadeNecessaria} {formatUnidade(item.unidadeMedida)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500 tabular-nums">
                      {falta > 0
                        ? `Faltam ${falta} ${formatUnidade(item.unidadeMedida)} para atingir a meta`
                        : 'Meta atingida — doações extras seguem para reserva do abrigo'}
                    </p>
                  </div>
                </div>

                {session?.usuario.perfil !== 'GESTOR_ONG' && (
                  <div className="mt-6 pt-4 border-t border-slate-200">
                    <Link
                      href={`/doar?itemId=${encodeURIComponent(item.id)}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0F2942] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Doar este item
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
