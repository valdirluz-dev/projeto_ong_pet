'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { ResilientImage } from '../components/ResilientImage';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';
import { useAsyncData } from '../hooks/useAsyncData';
import type { PorteAnimal } from '../types/ongpet';

export function FormAnimalPage({ editingId }: { editingId?: string }) {
  const { getAnimal, saveAnimal, addToast } = useOngPet();
  const { navigate } = useRouter();
  const animalQuery = useAsyncData(
    () => editingId ? getAnimal(editingId) : Promise.resolve(null),
    [editingId, getAnimal],
  );
  const existing = animalQuery.data;

  const [nome, setNome] = useState(existing?.nome ?? '');
  const [especie, setEspecie] = useState(existing?.especie ?? 'Cachorro');
  const [raca, setRaca] = useState(existing?.raca ?? '');
  const [idadeMeses, setIdadeMeses] = useState(
    existing?.idadeMeses !== null && existing?.idadeMeses !== undefined
      ? String(existing.idadeMeses)
      : '',
  );
  const [porte, setPorte] = useState<PorteAnimal>(existing?.porte ?? 'MEDIO');
  const [condicaoSaude, setCondicaoSaude] = useState(existing?.condicaoSaude ?? '');
  const [fotos, setFotos] = useState<string[]>(
    existing?.fotos?.length ? existing.fotos : [''],
  );
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setNome(existing.nome);
    setEspecie(existing.especie);
    setRaca(existing.raca ?? '');
    setIdadeMeses(existing.idadeMeses === null ? '' : String(existing.idadeMeses));
    setPorte(existing.porte);
    setCondicaoSaude(existing.condicaoSaude ?? '');
    setFotos(existing.fotos.length ? existing.fotos : ['']);
  }, [existing]);

  const adicionarFotoSlot = () => {
    if (fotos.length >= 5) {
      setErro('Limite máximo de 5 URLs de fotos por animal atingido.');
      return;
    }
    setErro(null);
    setFotos((prev) => [...prev, '']);
  };

  const removerFotoSlot = (idx: number) => {
    setErro(null);
    setFotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const atualizarFoto = (idx: number, val: string) => {
    setFotos((prev) => prev.map((f, i) => (i === idx ? val : f)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    const fotosPreenchidas = fotos.map((f) => f.trim()).filter(Boolean);
    if (fotosPreenchidas.length > 5) {
      setErro('São permitidas no máximo 5 URLs de fotos por animal.');
      return;
    }
    if (fotosPreenchidas.some((foto) => {
      try {
        const url = new URL(foto);
        return url.protocol !== 'http:' && url.protocol !== 'https:';
      } catch {
        return true;
      }
    })) {
      setErro('Cada foto deve ser uma URL pública iniciada com http:// ou https://.');
      return;
    }

    try {
      setSubmitting(true);
      const saved = await saveAnimal(
        {
          nome,
          especie,
          raca: raca.trim() || null,
          idadeMeses: idadeMeses.trim() !== '' ? Number(idadeMeses) : null,
          porte,
          condicaoSaude: condicaoSaude.trim() || null,
          fotos: fotosPreenchidas,
        },
        editingId,
      );
      addToast({
        type: 'success',
        title: editingId ? 'Ficha atualizada' : 'Animal cadastrado',
        description: `${saved.nome} foi salvo no catálogo do abrigo.`,
      });
      navigate('/painel/animais');
    } catch (err) {
      if (err instanceof ApiClientError) {
        const detalhes = err.response.erros?.map((x) => x.mensagem).join(' ');
        setErro(detalhes || err.response.message);
      } else {
        setErro('Erro ao salvar ficha do animal.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (editingId && animalQuery.loading) {
    return <p className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-slate-500">Carregando ficha...</p>;
  }

  if (editingId && animalQuery.error) {
    return <p role="alert" className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-red-700">{animalQuery.error.message}</p>;
  }

  return (
    <PainelLayout
      breadcrumb={editingId ? 'Animais / Editar' : 'Animais / Novo'}
      title={editingId ? `Editar ficha: ${existing?.nome || ''}` : 'Cadastrar novo animal'}
      description="Preencha os dados de identificação, histórico médico e até 5 URLs de fotografias."
      primaryAction={
        <Link
          href="/painel/animais"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Voltar
        </Link>
      }
    >
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="an-nome" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nome do animal *
              </label>
              <input
                id="an-nome"
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Paçoca"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label htmlFor="an-especie" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Espécie *
              </label>
              <select
                id="an-especie"
                value={especie}
                onChange={(e) => setEspecie(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="Cachorro">Cachorro</option>
                <option value="Gato">Gato</option>
              </select>
            </div>

            <div>
              <label htmlFor="an-raca" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Raça
              </label>
              <input
                id="an-raca"
                type="text"
                value={raca}
                onChange={(e) => setRaca(e.target.value)}
                placeholder="Ex.: SRD (Caramelo)"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="an-porte" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Porte *
                </label>
                <select
                  id="an-porte"
                  value={porte}
                  onChange={(e) => setPorte(e.target.value as PorteAnimal)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="PEQUENO">Pequeno</option>
                  <option value="MEDIO">Médio</option>
                  <option value="GRANDE">Grande</option>
                </select>
              </div>

              <div>
                <label htmlFor="an-idade" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Idade (meses)
                </label>
                <input
                  id="an-idade"
                  type="number"
                  min={0}
                  value={idadeMeses}
                  onChange={(e) => setIdadeMeses(e.target.value)}
                  placeholder="Ex.: 18"
                  className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="an-saude" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ficha médica e observações comportamentais
            </label>
            <textarea
              id="an-saude"
              rows={4}
              value={condicaoSaude}
              onChange={(e) => setCondicaoSaude(e.target.value)}
              placeholder="Descreva vacinas, castração, vermifugação, exames e perfil de convivência."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {/* Photo URLs (max 5) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">
                URLs de fotos ({fotos.length}/5 no máximo)
              </span>
              <button
                type="button"
                disabled={fotos.length >= 5}
                onClick={adicionarFotoSlot}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0F2942] border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Adicionar URL
              </button>
            </div>

            <div className="space-y-2.5">
              {fotos.map((url, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <div className="w-12 h-9 rounded-md overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                    <ResilientImage
                      src={url || null}
                      alt={`Prévia ${idx + 1}`}
                      className="w-full h-full object-cover"
                      fallbackLabel=""
                    />
                  </div>
                  <input
                    type="text"
                    aria-label={`URL da foto ${idx + 1}`}
                    value={url}
                    onChange={(e) => atualizarFoto(idx, e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  {fotos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removerFotoSlot(idx)}
                      aria-label={`Remover foto ${idx + 1}`}
                      className="p-2 text-red-700 hover:bg-red-50 rounded-lg border border-red-200"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              {submitting ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar animal'}
            </button>
            <Link
              href="/painel/animais"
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
