import React, { useMemo, useState } from 'react';
import { AlertTriangle, Eye, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PedidoDetalhesModal } from '@/components/PedidoDetalhesModal';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDateBR, STATUS_LABELS, todayISO } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { Pedido, StatusPedido } from '@/types';

const STATUS_OPCOES: StatusPedido[] = [
  'em_producao',
  'barco_pronto',
  'aguardando_coleta',
  'em_transito',
  'ocorrencia',
  'entregue',
  'cancelado',
];

/**
 * Dashboard operacional: sem gráficos, sem cards de KPI/contagens automáticas,
 * sem somas financeiras e sem seletor de período.
 */
export const DashboardPage: React.FC = () => {
  const { pedidos } = useStore();
  const [busca, setBusca] = useState('');
  const [statusFiltro, setStatusFiltro] = useState<string>('todos');
  const [pedidoSelecionado, setPedidoSelecionado] = useState<Pedido | null>(null);

  const hoje = todayISO();

  const alertas = useMemo(() => {
    return pedidos.filter((p) => {
      if (p.status === 'entregue' || p.status === 'cancelado') return false;
      const atrasado = Boolean(p.prazoEntrega && p.prazoEntrega < hoje);
      const ocorrencia = p.status === 'ocorrencia';
      return atrasado || ocorrencia;
    });
  }, [pedidos, hoje]);

  const enviosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return pedidos.filter((p) => {
      if (statusFiltro !== 'todos' && p.status !== statusFiltro) return false;
      if (!q) return true;
      const barco = p.embarcacao.editavel
        ? p.embarcacao.nomeCustomizado || 'Editável'
        : p.embarcacao.modelo;
      const destino = `${p.destino.cidade || p.faturamento.cidade} ${p.destino.uf || p.faturamento.uf}`;
      return (
        p.id.toLowerCase().includes(q) ||
        p.faturamento.cliente.toLowerCase().includes(q) ||
        barco.toLowerCase().includes(q) ||
        destino.toLowerCase().includes(q) ||
        p.transporte.transportadora.toLowerCase().includes(q)
      );
    });
  }, [pedidos, busca, statusFiltro]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Dashboard Operacional</h1>
          <p className="text-sm text-slate-600">
            Acompanhamento diário de envios, prazos e alertas de atenção.
          </p>
        </div>
        <Link
          to="/pedidos/novo"
          className="inline-flex items-center justify-center rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800"
        >
          + Novo Pedido
        </Link>
      </div>

      {/* Alertas operacionais necessários */}
      {alertas.length > 0 && (
        <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            <span>Alertas de atenção</span>
          </div>
          <ul className="divide-y divide-amber-200/70 text-sm">
            {alertas.map((p) => {
              const atrasado = p.prazoEntrega && p.prazoEntrega < hoje;
              return (
                <li
                  key={p.id}
                  className="flex flex-col justify-between gap-2 py-2 sm:flex-row sm:items-center"
                >
                  <div className="text-amber-950">
                    <span className="font-semibold">{p.id}</span> — {p.faturamento.cliente}{' '}
                    <span className="text-amber-800">
                      {p.status === 'ocorrencia'
                        ? `(Ocorrência: ${p.ocorrenciaDescricao || 'verificar detalhes'})`
                        : atrasado
                        ? `(Prazo vencido em ${formatDateBR(p.prazoEntrega)})`
                        : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPedidoSelecionado(p)}
                    className="self-start text-xs font-medium text-amber-900 underline hover:text-amber-700 sm:self-auto"
                  >
                    Abrir ficha
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Filtros operacionais */}
      <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por ID, cliente, barco, destino ou transportadora..."
            className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </div>
        <select
          value={statusFiltro}
          onChange={(e) => setStatusFiltro(e.target.value)}
          aria-label="Filtrar por status"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none"
        >
          <option value="todos">Todos os status</option>
          {STATUS_OPCOES.map((st) => (
            <option key={st} value={st}>
              {STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </section>

      {/* Lista de envios */}
      <section className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                ID
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Cliente
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Embarcação
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Destino
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Prazo
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transportadora
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Status
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {enviosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Nenhum envio corresponde aos filtros aplicados.
                </td>
              </tr>
            ) : (
              enviosFiltrados.map((pedido) => {
                const barco = pedido.embarcacao.editavel
                  ? pedido.embarcacao.nomeCustomizado || 'Editável'
                  : pedido.embarcacao.modelo;
                const destino = [
                  pedido.destino.cidade || pedido.faturamento.cidade,
                  pedido.destino.uf || pedido.faturamento.uf,
                ]
                  .filter(Boolean)
                  .join(' / ');

                return (
                  <tr key={pedido.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-3 text-center font-medium text-slate-900">
                      {pedido.id}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-800">
                      {pedido.faturamento.cliente}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {barco}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {destino || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {formatDateBR(pedido.prazoEntrega)}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-700">
                      {pedido.transporte.transportadora || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      <StatusBadge status={pedido.status} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => setPedidoSelecionado(pedido)}
                        title="Ver detalhes"
                        aria-label={`Ver detalhes do pedido ${pedido.id}`}
                        className="inline-flex rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      <PedidoDetalhesModal
        pedido={pedidoSelecionado}
        onClose={() => setPedidoSelecionado(null)}
      />
    </div>
  );
};
