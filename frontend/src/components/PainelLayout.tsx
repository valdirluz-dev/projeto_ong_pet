'use client';

import React from 'react';
import {
  ClipboardCheck,
  History,
  Lock,
  Package,
  PawPrint,
  Truck,
} from 'lucide-react';
import { useOngPet } from '../context/OngPetContext';
import { Link, useRouter } from '../context/RouterContext';

interface PainelLayoutProps {
  breadcrumb: string;
  title: string;
  description?: string;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

const SIDEBAR_LINKS = [
  { href: '/painel/animais', label: 'Animais', icon: PawPrint },
  { href: '/painel/adocoes', label: 'Solicitações de Adoção', icon: ClipboardCheck },
  { href: '/painel/itens', label: 'Itens Necessários', icon: Package },
  { href: '/painel/doacoes', label: 'Doações', icon: Truck },
  { href: '/painel/historico', label: 'Histórico Geral', icon: History },
];

export function PainelLayout({
  breadcrumb,
  title,
  description,
  primaryAction,
  children,
}: PainelLayoutProps) {
  const { session } = useOngPet();
  const { pathname } = useRouter();

  if (!session || session.usuario.perfil !== 'GESTOR_ONG') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-lg bg-slate-100 text-[#0F2942] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#0F2942]">Acesso restrito ao Gestor da ONG</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {session
              ? 'Sua conta atual possui perfil de Apoiador. Entre com uma conta de Gestor da ONG para gerenciar animais, solicitações e doações.'
              : 'Faça login com uma conta de Gestor da ONG para acessar o painel operacional.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname)}`}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] hover:bg-slate-800 rounded-lg transition-colors"
            >
              Entrar como Gestor
            </Link>
            <Link
              href="/animais"
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Voltar à vitrine
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside aria-label="Menu do painel administrativo" className="lg:w-64 shrink-0">
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="px-3 py-2 text-xs font-semibold text-slate-500">
              Administração da ONG
            </p>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {SIDEBAR_LINKS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                      active
                        ? 'bg-[#0F2942] text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F2942]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Painel <span aria-hidden="true">/</span> {breadcrumb}
              </p>
              <h1 className="text-2xl font-bold text-[#0F2942] mt-1 tracking-tight">
                {title}
              </h1>
              {description && (
                <p className="text-sm text-slate-600 mt-1">{description}</p>
              )}
            </div>
            {primaryAction && <div className="shrink-0">{primaryAction}</div>}
          </div>

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
