'use client';

import React, { useState } from 'react';
import { ArrowRight, RotateCcw, Search } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { AnimalStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import type { PorteAnimal } from '../types/ongpet';
import { formatIdade, formatPorte } from '../utils/formatters';

export function VitrineAnimaisPage() {
  const { listAnimais } = useOngPet();

  const [busca, setBusca] = useState('');
  const [especie, setEspecie] = useState('');
  const [porte, setPorte] = useState<PorteAnimal | ''>('');
  const [raca, setRaca] = useState('');
  const [idadeMaxMeses, setIdadeMaxMeses] = useState<string>('');
  const [page, setPage] = useState(0);

  // Public showcase strictly lists DISPONIVEL pets
  const query = useAsyncData(() => listAnimais({
      busca,
      especie,
      porte,
      raca,
      idadeMaxMeses: idadeMaxMeses ? Number(idadeMaxMeses) : '',
      status: 'DISPONIVEL',
      page,
      size: 9,
    }), [listAnimais, busca, especie, porte, raca, idadeMaxMeses, page]);
  const resultado = query.data ?? { content: [], page, size: 9, totalElements: 0, totalPages: 0 };

  const hasFilters = Boolean(busca || especie || porte || raca || idadeMaxMeses);

  const limparFiltros = () => {
    setBusca('');
    setEspecie('');
    setPorte('');
    setRaca('');
    setIdadeMaxMeses('');
    setPage(0);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0F2942] tracking-tight">
            Vitrine de animais para adoção
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Todos os animais listados estão disponíveis e possuem ficha médica revisada pela equipe do abrigo.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-600 tabular-nums shrink-0">
          {resultado.content.length}{' '}
          {resultado.content.length === 1 ? 'animal disponível' : 'animais disponíveis'}
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label="Filtros da vitrine de animais"
        className="mt-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <div>
          <label htmlFor="filtro-busca" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Buscar por nome ou saúde
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="filtro-busca"
              type="text"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPage(0);
              }}
              placeholder="Ex.: Paçoca, castrado"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filtro-especie" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Espécie
          </label>
          <select
            id="filtro-especie"
            value={especie}
            onChange={(e) => {
              setEspecie(e.target.value);
              setPage(0);
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          >
            <option value="">Todas</option>
            <option value="Cachorro">Cachorro</option>
            <option value="Gato">Gato</option>
          </select>
        </div>

        <div>
          <label htmlFor="filtro-porte" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Porte
          </label>
          <select
            id="filtro-porte"
            value={porte}
            onChange={(e) => {
              setPorte(e.target.value as PorteAnimal | '');
              setPage(0);
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          >
            <option value="">Todos</option>
            <option value="PEQUENO">Pequeno</option>
            <option value="MEDIO">Médio</option>
            <option value="GRANDE">Grande</option>
          </select>
        </div>

        <div>
          <label htmlFor="filtro-raca" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Raça
          </label>
          <input
            id="filtro-raca"
            type="text"
            value={raca}
            onChange={(e) => {
              setRaca(e.target.value);
              setPage(0);
            }}
            placeholder="Ex.: SRD, Siamês"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          />
        </div>

        <div>
          <label htmlFor="filtro-idade" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Idade máxima (meses)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="filtro-idade"
              type="number"
              min={1}
              value={idadeMaxMeses}
              onChange={(e) => {
                setIdadeMaxMeses(e.target.value);
                setPage(0);
              }}
              placeholder="Ex.: 24"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={limparFiltros}
                title="Limpar filtros"
                aria-label="Limpar filtros"
                className="p-2.5 text-slate-600 hover:text-[#0F2942] border border-slate-300 rounded-lg hover:bg-slate-50 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </form>

      {query.loading && <p className="mt-8 text-sm text-slate-500">Carregando animais...</p>}
      {query.error && <p role="alert" className="mt-8 text-sm text-red-700">{query.error.message}</p>}

      {/* Grid or Empty State */}
      {!query.loading && !query.error && resultado.content.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-lg font-bold text-[#0F2942]">
            Nenhum animal encontrado com estes filtros
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
            Tente ampliar a faixa de idade ou remover parte dos filtros selecionados para visualizar todos os animais disponíveis.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={limparFiltros}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Limpar todos os filtros
            </button>
          )}
        </div>
      ) : !query.loading && !query.error ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resultado.content.map((animal) => (
            <Link
              key={animal.id}
              href={`/animais/${animal.id}`}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <ResilientImage
                  src={animal.fotos[0]}
                  alt={`Fotografia de ${animal.nome}, ${animal.especie}`}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-[#0F2942]">{animal.nome}</h2>
                    <AnimalStatusText status={animal.status} />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    {animal.especie} <span aria-hidden="true">·</span>{' '}
                    {animal.raca || 'Sem raça definida'} <span aria-hidden="true">·</span>{' '}
                    {formatPorte(animal.porte)} <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{formatIdade(animal.idadeMeses)}</span>
                  </p>
                  {animal.condicaoSaude && (
                    <p className="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {animal.condicaoSaude}
                    </p>
                  )}
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 group-hover:text-teal-800">
                  Ver ficha e adotar
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : null}

      {/* Pagination */}
      {resultado.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
          <p className="text-xs text-slate-600 tabular-nums">
            Página {resultado.page + 1} de {resultado.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={resultado.page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={resultado.page + 1 >= resultado.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
