'use client';

import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { ApiClientError, useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';

export function LoginPage() {
  const { login, addToast } = useOngPet();
  const { query, navigate } = useRouter();
  const redirectTarget = query.get('redirect');

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const concluirLogin = async (userEmail: string, userPassword: string) => {
    setErro(null);
    setSubmitting(true);
    try {
      const auth = await login(userEmail, userPassword);
      addToast({
        type: 'success',
        title: `Bem-vindo(a), ${auth.usuario.nome.split(' ')[0]}`,
        description:
            auth.usuario.perfil === 'GESTOR_ONG'
                ? 'Sessão iniciada como Gestor da ONG.'
                : 'Sessão iniciada como Apoiador.',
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
        setErro('Não foi possível realizar o login.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    concluirLogin(email, senha);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
          Entrar no ONG PET
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          Acesse sua conta única de Apoiador para adotar e doar, ou entre como Gestor da ONG.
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
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              E-mail
            </label>
            <input
              id="login-email"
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
            <label htmlFor="login-senha" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Senha
            </label>
            <input
              id="login-senha"
              type="password"
              required
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            Entrar
          </button>
        </form>

        {/* Demo Quick Access */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Acesso rápido de demonstração
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => concluirLogin('apoiador@ongpet.org.br', 'ongpet123')}
              className="px-3 py-2 text-xs font-semibold text-[#0F2942] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-center"
            >
              Entrar como Apoiador
            </button>
            <button
              type="button"
              onClick={() => concluirLogin('gestor@ongpet.org.br', 'ongpet123')}
              className="px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-lg transition-colors text-center"
            >
              Entrar como Gestor
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Ainda não possui conta?{' '}
          <Link
            href={
              redirectTarget
                ? `/cadastro?redirect=${encodeURIComponent(redirectTarget)}`
                : '/cadastro'
            }
            className="font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2"
          >
            Criar cadastro
          </Link>
        </p>
      </div>
    </div>
  );
}
