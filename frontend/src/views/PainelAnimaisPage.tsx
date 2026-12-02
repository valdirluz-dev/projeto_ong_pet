'use client';

import React, { useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { ResilientImage } from '../components/ResilientImage';
import { AnimalStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import type { StatusAnimal } from '../types/ongpet';
import { formatIdade, formatPorte } from '../utils/formatters';

export function PainelAnimaisPage() {
  const { listAnimais } = useOngPet();
  const [statusFilter, setStatusFilter] = useState<StatusAnimal | ''>('');
  const [busca, setBusca] = useState('');
  const animaisQuery = useAsyncData(() => listAnimais({
      status: statusFilter,
      busca,
      size: 50,
      gestao: true,
    }), [listAnimais, statusFilter, busca]);
  const animais = animaisQuery.data?.content ?? [];

  return (
    <PainelLayout
      breadcrumb="Animais"
      title="Animais do abrigo"
      description="Gerencie fichas médicas, fotos e acompanhe animais disponíveis, em processo ou adotados."
      primaryAction={
        <Link
          href="/painel/animais/novo"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Cadastrar animal
        </Link>
      }
    >
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {[
            { value: '', label: 'Todos' },
            { value: 'DISPONIVEL', label: 'Disponíveis' },
            { value: 'EM_PROCESSO', label: 'Em processo' },
            { value: 'ADOTADO', label: 'Adotados' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setStatusFilter(tab.value as StatusAnimal | '')}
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            aria-label="Buscar animal no painel"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar nome ou raça..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {/* Table */}
      {animaisQuery.loading && <p className="mb-4 text-sm text-slate-500">Carregando animais...</p>}
      {animaisQuery.error && <p role="alert" className="mb-4 text-sm text-red-700">{animaisQuery.error.message}</p>}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {animaisQuery.loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Carregando...</div>
        ) : animaisQuery.error ? null : animais.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#0F2942]">Nenhum animal encontrado</p>
            <p className="text-xs text-slate-500 mt-1">
              Ajuste o filtro de status ou cadastre um novo animal no sistema.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Animal</th>
                  <th className="py-3 px-4">Espécie e porte</th>
                  <th className="py-3 px-4">Idade</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {animais.map((animal) => (
                  <tr key={animal.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-9 rounded-md overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <ResilientImage
                            src={animal.fotos[0]}
                            alt={animal.nome}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-[#0F2942]">{animal.nome}</p>
                          <p className="text-xs text-slate-500">{animal.raca || 'SRD'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {animal.especie} <span aria-hidden="true">·</span> {formatPorte(animal.porte)}
                    </td>
                    <td className="py-3 px-4 text-slate-700 tabular-nums">
                      {formatIdade(animal.idadeMeses)}
                    </td>
                    <td className="py-3 px-4">
                      <AnimalStatusText status={animal.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/animais/${animal.id}`}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-[#0F2942] whitespace-nowrap"
                        >
                          Ficha
                        </Link>
                        <Link
                          href={`/painel/animais/${animal.id}/editar`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0F2942] border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          Editar
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PainelLayout>
  );
}
