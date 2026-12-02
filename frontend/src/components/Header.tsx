'use client';

import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';

export function Header() {
  const { session, logout, addToast } = useOngPet();
  const { pathname, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isGestor = session?.usuario.perfil === 'GESTOR_ONG';
  const isApoiador = session?.usuario.perfil === 'APOIADOR';

  const navItems = [
    { href: '/animais', label: 'Animais' },
    { href: '/necessidades', label: 'Necessidades' },
    ...(isGestor
      ? [
          { href: '/painel/animais', label: 'Painel Gestor' },
          { href: '/painel/adocoes', label: 'Solicitações' },
        ]
      : isApoiador
      ? [
          { href: '/doar', label: 'Doar' },
          { href: '/minhas-adocoes', label: 'Minhas Adoções' },
          { href: '/minhas-doacoes', label: 'Minhas Doações' },
        ]
      : [
          { href: '/doar', label: 'Doar' },
          { href: '/cadastro', label: 'Criar Conta' },
        ]),
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    addToast({ type: 'info', title: 'Sessão encerrada', description: 'Você saiu da sua conta.' });
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single text element) */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-lg font-extrabold tracking-tight text-[#0F2942] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded"
        >
          ONG PET
        </Link>

        {/* Zone 2: 4–5 single-line navigation links */}
        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 ${
                  active
                    ? 'text-[#0F2942] border-teal-600'
                    : 'text-slate-600 border-transparent hover:text-[#0F2942] hover:border-slate-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action on desktop + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {session ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#0F2942] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Sair ({session.usuario.nome.split(' ')[0]})
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Entrar
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu móvel"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1"
        >
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-slate-100 text-[#0F2942] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-3 border-t border-slate-200">
            {session ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Sair da conta ({session.usuario.nome})
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800"
              >
                Entrar
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
