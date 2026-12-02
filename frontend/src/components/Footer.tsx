import React from 'react';
import { Link } from '../context/RouterContext';

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="font-display text-base font-extrabold tracking-tight text-[#0F2942]">
            ONG PET
          </span>
          <p className="text-xs text-slate-600 mt-1">
            Gestão centralizada de adoções responsáveis e rastreamento de doações para abrigos.
          </p>
        </div>

        <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
          <Link href="/animais" className="hover:text-[#0F2942] transition-colors whitespace-nowrap">
            Vitrine de animais
          </Link>
          <Link href="/necessidades" className="hover:text-[#0F2942] transition-colors whitespace-nowrap">
            Necessidades da ONG
          </Link>
          <Link href="/doar" className="hover:text-[#0F2942] transition-colors whitespace-nowrap">
            Registrar doação
          </Link>
          <Link href="/cadastro" className="hover:text-[#0F2942] transition-colors whitespace-nowrap">
            Cadastro
          </Link>
        </nav>
      </div>
    </footer>
  );
}
