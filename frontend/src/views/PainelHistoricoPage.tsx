'use client';

import React, { useMemo, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { PainelLayout } from '../components/PainelLayout';
import { AdocaoStatusText, DoacaoStatusText } from '../components/StatusIndicator';
import { useOngPet } from '../context/OngPetContext';
import { Link } from '../context/RouterContext';
import {
  formatDataHora,
  formatStatusAdocao,
  formatStatusDoacao,
  formatUnidade,
  shortUuid,
} from '../utils/formatters';

export function PainelHistoricoPage() {
  const { session, listDoacoes, listAdocoes, resetDemoData, requestConfirmation } = useOngPet();

  const [tipo, setTipo] = useState<'TODOS' | 'DOACOES' | 'ADOCOES'>('TODOS');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [status, setStatus] = useState('');

  const { doacoes, adocoes } = useMemo(() => {
    if (session?.usuario.perfil !== 'GESTOR_ONG') {
      return { doacoes: [], adocoes: [] };
    }
    const d =
      tipo === 'ADOCOES'
        ? []
        : listDoacoes({ dataInicio, dataFim, status: status || undefined, size: 50 }).content;
    const a =
      tipo === 'DOACOES'
        ? []
        : listAdocoes({ dataInicio, dataFim, status: status || undefined, size: 50 }).content;
    return { doacoes: d, adocoes: a };
  }, [session, tipo, dataInicio, dataFim, status, listDoacoes, listAdocoes]);

  const exportarCsv = () => {
    const linhas = [['Tipo', 'Codigo', 'Data', 'Responsavel', 'Resumo', 'Status']];
    doacoes.forEach((d) => {
      linhas.push([
        'Doacao',
        shortUuid(d.id),
        formatDataHora(d.dataDoacao),
        d.doador?.nome || 'Apoiador',
        d.itens
          .map((i) => `${i.itemNome} (${i.quantidadeDoada} ${formatUnidade(i.unidadeMedida)})`)
          .join('; '),
        formatStatusDoacao(d.status),
      ]);
    });
    adocoes.forEach((a) => {
      linhas.push([
        'Adocao',
        shortUuid(a.id),
        formatDataHora(a.dataSolicitacao),
        a.adotante?.nome || 'Apoiador',
        `${a.animal.nome} (${a.animal.especie})`,
        formatStatusAdocao(a.status),
      ]);
    });

    const csv = linhas
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ongpet-historico-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = async () => {
    const confirmed = await requestConfirmation({
      title: 'Restaurar dados iniciais de demonstração?',
      description:
        'Todas as edições locais em animais, itens, doações e adoções serão revertidas ao conjunto inicial.',
      confirmLabel: 'Restaurar dados',
      tone: 'danger',
    });
    if (confirmed) {
      resetDemoData();
    }
  };

  return (
    <PainelLayout
      breadcrumb="Histórico Geral"
      title="Histórico operacional de doações e adoções"
      description="Consulte movimentações por período e status para prestação de contas e controle do abrigo."
      primaryAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportarCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F2942] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restaurar dados
          </button>
        </div>
      }
    >
      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label htmlFor="hist-tipo" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Tipo de registro
          </label>
          <select
            id="hist-tipo"
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value as 'TODOS' | 'DOACOES' | 'ADOCOES');
              setStatus('');
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
          >
            <option value="TODOS">Doações e Adoções</option>
            <option value="DOACOES">Somente Doações</option>
            <option value="ADOCOES">Somente Adoções</option>
          </select>
        </div>

        <div>
          <label htmlFor="hist-inicio" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Data inicial
          </label>
          <input
            id="hist-inicio"
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="hist-fim" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Data final
          </label>
          <input
            id="hist-fim"
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="hist-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Status
          </label>
          <select
            id="hist-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
          >
            <option value="">Todos</option>
            {tipo !== 'ADOCOES' && (
              <>
                <option value="RECEBIDA">Doação: Recebida</option>
                <option value="EM_TRIAGEM">Doação: Em triagem</option>
                <option value="DISTRIBUIDA">Doação: Distribuída</option>
              </>
            )}
            {tipo !== 'DOACOES' && (
              <>
                <option value="PENDENTE">Adoção: Pendente</option>
                <option value="APROVADA">Adoção: Aprovada</option>
                <option value="REPROVADA">Adoção: Reprovada</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Results */}
      {doacoes.length === 0 && adocoes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-[#0F2942]">
            Nenhum registro encontrado para o período selecionado
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Limpe ou amplie o intervalo de datas para consultar mais registros.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {doacoes.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F2942]">Doações registradas</h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {doacoes.length} registro(s)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">Código</th>
                      <th className="py-2.5 px-4">Data</th>
                      <th className="py-2.5 px-4">Doador</th>
                      <th className="py-2.5 px-4">Itens</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Detalhe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {doacoes.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-semibold text-[#0F2942]">
                          #{shortUuid(d.id)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-600">
                          {formatDataHora(d.dataDoacao)}
                        </td>
                        <td className="py-3 px-4 text-slate-700">{d.doador?.nome || 'Apoiador'}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          {d.itens.length} {d.itens.length === 1 ? 'item' : 'itens'}
                        </td>
                        <td className="py-3 px-4">
                          <DoacaoStatusText status={d.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/painel/doacoes/${d.id}`}
                            className="text-xs font-semibold text-teal-700 hover:underline"
                          >
                            Abrir
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {adocoes.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F2942]">Solicitações de adoção</h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {adocoes.length} registro(s)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">Código</th>
                      <th className="py-2.5 px-4">Data</th>
                      <th className="py-2.5 px-4">Adotante</th>
                      <th className="py-2.5 px-4">Animal</th>
                      <th className="py-2.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {adocoes.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-semibold text-[#0F2942]">
                          #{shortUuid(a.id)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-600">
                          {formatDataHora(a.dataSolicitacao)}
                        </td>
                        <td className="py-3 px-4 text-slate-700">{a.adotante?.nome || 'Apoiador'}</td>
                        <td className="py-3 px-4 font-medium text-[#0F2942]">
                          {a.animal.nome} ({a.animal.especie})
                        </td>
                        <td className="py-3 px-4">
                          <AdocaoStatusText status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </PainelLayout>
  );
}
