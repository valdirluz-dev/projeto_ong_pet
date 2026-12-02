import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="text-2xl font-bold text-[#0F2942]">Página não encontrada</h1>
        <p className="text-sm text-slate-600 mt-2">
          A rota acessada não existe nesta plataforma.
        </p>
        <Link
          href="/animais"
          className="mt-6 inline-flex px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg"
        >
          Ir para vitrine de animais
        </Link>
      </div>
    </div>
  );
}
