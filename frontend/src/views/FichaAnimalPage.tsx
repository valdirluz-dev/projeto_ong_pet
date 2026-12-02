'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Stethoscope } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { AnimalStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatData, formatIdade, formatPorte } from '../utils/formatters';

export function FichaAnimalPage({ id }: { id: string }) {
  const { getAnimal, session } = useOngPet();
  const { navigate } = useRouter();
  const animalQuery = useAsyncData(() => getAnimal(id), [getAnimal, id]);
  const animal = animalQuery.data;
  const [fotoIndex, setFotoIndex] = useState(0);

  if (animalQuery.loading) {
    return <p className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-slate-500">Carregando ficha...</p>;
  }

  if (!animal) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#0F2942]">Animal não encontrado</h1>
          <p className="text-sm text-slate-600 mt-2">
            {animalQuery.error?.message || 'O registro solicitado não foi localizado ou foi removido.'}
          </p>
          <Link
            href="/animais"
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Voltar à vitrine
          </Link>
        </div>
      </div>
    );
  }

  const fotos = animal.fotos.length > 0 ? animal.fotos : [null];
  const fotoAtual = fotos[Math.min(fotoIndex, fotos.length - 1)];

  const handleQueroAdotar = () => {
    if (!session) {
      navigate(`/login?redirect=${encodeURIComponent(`/animais/${animal.id}/adotar`)}`);
      return;
    }
    navigate(`/animais/${animal.id}/adotar`);
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/animais"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2942] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar à vitrine
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Photo Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
            <ResilientImage
              src={fotoAtual}
              alt={`Foto ${fotoIndex + 1} de ${animal.nome}`}
              className="w-full h-full object-cover"
            />
          </div>

          {animal.fotos.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5" role="group" aria-label="Galeria de fotos">
              {animal.fotos.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setFotoIndex(idx)}
                  aria-label={`Ver foto ${idx + 1} de ${animal.nome}`}
                  aria-pressed={idx === fotoIndex}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                    idx === fotoIndex ? 'border-[#0F2942]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <ResilientImage src={url} alt={`Miniatura ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Medical Record & Action */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-extrabold text-[#0F2942] tracking-tight">
              {animal.nome}
            </h1>
            <AnimalStatusText status={animal.status} />
          </div>

          <p className="mt-2 text-sm text-slate-600">
            {animal.especie} <span aria-hidden="true">·</span> {animal.raca || 'SRD'}{' '}
            <span aria-hidden="true">·</span> {formatPorte(animal.porte)}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 py-4 border-y border-slate-200 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Idade estimada</dt>
              <dd className="mt-0.5 font-semibold text-[#0F2942] tabular-nums">
                {formatIdade(animal.idadeMeses)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Atualização da ficha</dt>
              <dd className="mt-0.5 font-mono text-xs font-semibold text-[#0F2942] tabular-nums">
                {formatData(animal.updatedAt)}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-[#0F2942] flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-700" aria-hidden="true" />
              Ficha médica e comportamento
            </h2>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {animal.condicaoSaude ||
                'Sem observações clínicas adicionais registradas no momento.'}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200">
            {animal.status === 'DISPONIVEL' ? (
              session?.usuario.perfil === 'GESTOR_ONG' ? (
                <Link
                  href={`/painel/animais/${animal.id}/editar`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Editar ficha no painel
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleQueroAdotar}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    Quero adotar {animal.nome}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  {!session && (
                    <p className="mt-2.5 text-xs text-slate-500 text-center">
                      Solicitaremos seu login de Apoiador na próxima etapa.
                    </p>
                  )}
                </>
              )
            ) : (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
                {animal.status === 'EM_PROCESSO'
                  ? 'Este animal já possui uma solicitação de adoção em análise pela equipe da ONG.'
                  : 'Este animal já foi adotado e encontrou um novo lar.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
