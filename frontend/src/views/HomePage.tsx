'use client';

import React from 'react';
import { ArrowRight, CheckCircle2, ClipboardList, HeartHandshake, PackageCheck } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { AnimalStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatIdade, formatPorte, formatUnidade } from '../utils/formatters';

const HERO_SHELTER_IMAGE = '/assets/images/hero_ong_shelter_1796215272599.jpg';

export function HomePage() {
  const { listAnimais, listItens, session } = useOngPet();
  const animaisQuery = useAsyncData(() => listAnimais({ size: 3, page: 0 }), [listAnimais]);
  const itensQuery = useAsyncData(() => listItens(false), [listItens]);
  const animaisDestaque = animaisQuery.data?.content ?? [];
  const itensAtivos = (itensQuery.data ?? []).slice(0, 4);

  return (
    <div className="bg-slate-50">
      {/* Hero Section: Asymmetric 2-column split */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-teal-700 tracking-wide">
                Gestão centralizada para ONGs de proteção animal
              </p>
              <h1
                className="mt-3 text-[#0F2942] font-extrabold tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
              >
                Adoções seguras e doações rastreadas em um lugar
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Substitua planilhas dispersas por uma vitrine pública de animais com ficha
                médica completa, pedidos de adoção auditados e catálogo transparente de
                insumos do abrigo.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/animais"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  Ver animais para adoção
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/necessidades"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0F2942] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  Doar insumos necessários
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ResilientImage
                  src={HERO_SHELTER_IMAGE}
                  alt="Cão resgatado sentado ao lado de cuidadora no pátio do abrigo"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 3-Column Value Strip below Hero */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0F2942] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">01. Adoção padronizada</h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  Vitrine aberta com histórico clínico, castração e avaliação segura de solicitações.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-teal-700 flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">02. Doações rastreadas</h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  Acompanhe cada entrega da recepção à triagem e distribuição com registro auditado.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-amber-700 flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">03. Conta única de apoiador</h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  Um único cadastro para solicitar adoções e registrar doações sem burocracia.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Animals Showcase */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0F2942] tracking-tight">
              Animais prontos para um novo lar
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Consulte a ficha médica completa antes de enviar sua solicitação de adoção.
            </p>
          </div>
          <Link
            href="/animais"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
          >
            Ver vitrine completa
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {animaisQuery.loading ? (
            <p className="col-span-full text-sm text-slate-500">Carregando animais...</p>
          ) : animaisQuery.error ? (
            <p role="alert" className="col-span-full text-sm text-red-700">{animaisQuery.error.message}</p>
          ) : animaisDestaque.map((animal) => (
            <Link
              key={animal.id}
              href={`/animais/${animal.id}`}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <ResilientImage
                  src={animal.fotos[0]}
                  alt={`Foto de ${animal.nome}, ${animal.especie}`}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#0F2942]">{animal.nome}</h3>
                    <AnimalStatusText status={animal.status} />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    {animal.especie} <span aria-hidden="true">·</span> {formatPorte(animal.porte)}{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{formatIdade(animal.idadeMeses)}</span>
                  </p>
                  {animal.condicaoSaude && (
                    <p className="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {animal.condicaoSaude}
                    </p>
                  )}
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 group-hover:text-teal-800">
                  Ver ficha médica
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Active Supply Needs Preview */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-bold text-[#0F2942] tracking-tight">
                Necessidades prioritárias do abrigo
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Cada item listado reflete a demanda atual da equipe veterinária e de
                manutenção. Registre sua doação online e acompanhe o recebimento etapa a etapa.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/doar"
                  className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Registrar doação
                </Link>
                <Link
                  href="/necessidades"
                  className="px-4 py-2 text-sm font-semibold text-[#0F2942] border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Ver todos os itens
                </Link>
              </div>
              {!session && (
                <p className="mt-4 text-xs text-slate-500 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" aria-hidden="true" />
                  Vitrine aberta ao público; login solicitado apenas ao confirmar doação ou adoção.
                </p>
              )}
            </div>

            <div className="lg:col-span-7 border border-slate-200 rounded-xl divide-y divide-slate-200 bg-slate-50/50">
              {itensQuery.loading ? (
                <p className="p-5 text-sm text-slate-500">Carregando necessidades...</p>
              ) : itensQuery.error ? (
                <p role="alert" className="p-5 text-sm text-red-700">{itensQuery.error.message}</p>
              ) : itensAtivos.map((item) => {
                const pct = Math.min(
                  100,
                  Math.round((item.quantidadeArrecadada / item.quantidadeNecessaria) * 100),
                );
                return (
                  <div key={item.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F2942] truncate">{item.nome}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.categoria || 'Geral'} <span aria-hidden="true">·</span> Meta:{' '}
                        <span className="font-mono tabular-nums text-slate-700">
                          {item.quantidadeArrecadada}/{item.quantidadeNecessaria}{' '}
                          {formatUnidade(item.unidadeMedida)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="w-28 h-2 bg-slate-200 rounded-full overflow-hidden" aria-hidden="true">
                        <div
                          className="h-full bg-teal-600 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums font-medium text-slate-700 w-10 text-right">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
