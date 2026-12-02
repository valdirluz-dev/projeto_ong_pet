'use client';

import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { AnimalStatusText } from '../components/StatusIndicator';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';
import { formatIdade, formatPorte } from '../utils/formatters';

export function SolicitarAdocaoPage({ id }: { id: string }) {
  const { session, getAnimal, solicitarAdocao, requestConfirmation, addToast } = useOngPet();
  const { navigate } = useRouter();

  const animal = getAnimal(id);
  const [observacao, setObservacao] = useState('');
  const [aceite, setAceite] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <Lock className="w-8 h-8 text-[#0F2942] mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#0F2942]">Entre como Apoiador para solicitar adoção</h1>
          <p className="text-sm text-slate-600 mt-2">
            Após o login, você retornará automaticamente para concluir a solicitação.
          </p>
          <Link
            href={`/login?redirect=${encodeURIComponent(`/animais/${id}/adotar`)}`}
            className="mt-6 inline-flex px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Entrar na conta
          </Link>
        </div>
      </div>
    );
  }

  if (session.usuario.perfil !== 'APOIADOR') {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#0F2942]">Perfil exclusivo de Apoiador</h1>
          <p className="text-sm text-slate-600 mt-2">
            Contas de Gestor avaliam solicitações pelo painel administrativo. Para solicitar adoção, utilize uma conta de Apoiador.
          </p>
          <Link
            href="/painel/adocoes"
            className="mt-6 inline-flex px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
          >
            Ir para o painel de adoções
          </Link>
        </div>
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#0F2942]">Animal não encontrado</h1>
          <Link href="/animais" className="mt-5 inline-flex text-sm font-semibold text-teal-700">
            Voltar à vitrine
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    if (!aceite) {
      setErro('Confirme o compromisso de adoção responsável antes de enviar.');
      return;
    }

    const confirmed = await requestConfirmation({
      title: `Confirmar solicitação para ${animal.nome}?`,
      description:
        'Ao enviar, o status do animal mudará para "Em processo" enquanto a equipe da ONG analisa sua solicitação.',
      confirmLabel: 'Enviar solicitação',
      cancelLabel: 'Revisar dados',
    });
    if (!confirmed) return;

    try {
      solicitarAdocao(animal.id, observacao);
      addToast({
        type: 'success',
        title: 'Solicitação enviada',
        description: `Seu pedido de adoção para ${animal.nome} foi registrado como Pendente.`,
      });
      navigate('/minhas-adocoes', { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErro(err.response.message);
      } else {
        setErro('Erro ao registrar solicitação de adoção.');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href={`/animais/${animal.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2942] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar à ficha de {animal.nome}
      </Link>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
          Solicitar adoção
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Revise os dados do animal e confirme sua disponibilidade para avaliação pela equipe da ONG.
        </p>

        {/* Animal Summary Row */}
        <div className="mt-6 p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-4">
          <div className="w-20 h-16 rounded-md overflow-hidden bg-slate-200 shrink-0">
            <ResilientImage
              src={animal.fotos[0]}
              alt={animal.nome}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0F2942]">{animal.nome}</h2>
              <AnimalStatusText status={animal.status} />
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {animal.especie} <span aria-hidden="true">·</span> {animal.raca || 'SRD'}{' '}
              <span aria-hidden="true">·</span> {formatPorte(animal.porte)}{' '}
              <span aria-hidden="true">·</span> {formatIdade(animal.idadeMeses)}
            </p>
          </div>
        </div>

        {erro && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{erro}</span>
          </div>
        )}

        {animal.status !== 'DISPONIVEL' ? (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
            Este animal não está disponível para novas solicitações no momento ({animal.status}).
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="obs-adocao" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Informações sobre seu lar e rotina (opcional)
              </label>
              <textarea
                id="obs-adocao"
                rows={4}
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex.: Moro em apartamento telado, tenho experiência prévia com gatos e disponibilidade para visita."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={aceite}
                onChange={(e) => setAceite(e.target.checked)}
                className="mt-1 w-4 h-4 text-teal-700 border-slate-300 rounded focus:ring-teal-600"
              />
              <span className="text-sm text-slate-700 leading-relaxed">
                Declaro estar ciente das condições médicas descritas na ficha de {animal.nome} e comprometo-me a oferecer cuidados veterinários, alimentação adequada e ambiente seguro.
              </span>
            </label>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                Confirmar solicitação de adoção
              </button>
              <Link
                href={`/animais/${animal.id}`}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                Cancelar
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
