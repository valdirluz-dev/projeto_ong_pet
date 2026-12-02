'use client';

import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';
import type { PerfilUsuario } from '../types/ongpet';

export function CadastroPage() {
  const { cadastro, addToast } = useOngPet();
  const { query, navigate } = useRouter();
  const redirectTarget = query.get('redirect');

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState<PerfilUsuario>('APOIADOR');
  const [codigoConvite, setCodigoConvite] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSubmitting(true);
    try {
      const auth = await cadastro({
        nome,
        email,
        senha,
        perfil,
        codigoConvite: perfil === 'GESTOR_ONG' ? codigoConvite : undefined,
      });
      addToast({
        type: 'success',
        title: 'Conta criada com sucesso',
        description: `Bem-vindo(a), ${auth.usuario.nome}!`,
      });
      if (redirectTarget) {
        navigate(redirectTarget, { replace: true });
      } else if (auth.usuario.perfil === 'GESTOR_ONG') {
        navigate('/painel/animais', { replace: true });
      } else {
        navigate('/animais', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErro(err.response.message);
      } else {
        setErro('Erro ao concluir cadastro.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
          Criar conta no ONG PET
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          Um único cadastro permite acompanhar solicitações de adoção e registrar doações.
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tipo de perfil
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setPerfil('APOIADOR')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors ${
                  perfil === 'APOIADOR'
                    ? 'bg-white text-[#0F2942] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                Apoiador (Adotar / Doar)
              </button>
              <button
                type="button"
                onClick={() => setPerfil('GESTOR_ONG')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors ${
                  perfil === 'GESTOR_ONG'
                    ? 'bg-white text-[#0F2942] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                Gestor da ONG
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="cad-nome" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nome completo
            </label>
            <input
              id="cad-nome"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <div>
            <label htmlFor="cad-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              E-mail
            </label>
            <input
              id="cad-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com.br"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <div>
            <label htmlFor="cad-senha" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Senha (mínimo 8 caracteres)
            </label>
            <input
              id="cad-senha"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          {perfil === 'GESTOR_ONG' && (
            <div>
              <label htmlFor="cad-convite" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Código de convite institucional
              </label>
              <input
                id="cad-convite"
                type="text"
                required
                value={codigoConvite}
                onChange={(e) => setCodigoConvite(e.target.value)}
                placeholder="Código fornecido pela ONG"
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            {submitting ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Já possui cadastro?{' '}
          <Link
            href={
              redirectTarget
                ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                : '/login'
            }
            className="font-semibold text-[#0F2942] underline underline-offset-2"
          >
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
