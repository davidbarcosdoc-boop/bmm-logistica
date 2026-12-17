import React, { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { PedidoDetalhesModal } from '@/components/PedidoDetalhesModal';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDateBR } from '@/lib/format';
import { canEditProducao } from '@/lib/nav';
import { useStore } from '@/lib/store';
import type { Pedido } from '@/types';

/**
 * Fila operacional simples de Barcos Prontos / Estoque.
 * Sem cards de métricas e sem abas com contagens.
 */
export const EstoquePage: React.FC = () => {
  const { pedidos, perfil, atualizarStatusPedido } = useStore();
  const [busca, setBusca] = useState('');
  const [pedidoSelecionado, setPedidoSelecionado] = useState<Pedido | null>(null);

  const podeAgir = canEditProducao(perfil);

  const fila = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return pedidos.filter((p) => {
      const naFila =
        p.status === 'em_producao' ||
        p.status === 'barco_pronto' ||
        p.status === 'aguardando_coleta';
      if (!naFila) return false;
      if (!q) return true;
      const barco = p.embarcacao.editavel
        ? p.embarcacao.nomeCustomizado || 'Editável'
        : p.embarcacao.modelo;
      return (
        p.id.toLowerCase().includes(q) ||
        p.faturamento.cliente.toLowerCase().includes(q) ||
        barco.toLowerCase().includes(q)
      );
    });
  }, [pedidos, busca]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Barcos Prontos</h1>
        <p className="text-sm text-slate-600">
          Fila operacional de preparação, liberação e coleta de embarcações.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Filtrar fila por ID, cliente ou embarcação..."
          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                ID
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Embarcação
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Cliente
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Prazo de Entrega
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Data de Coleta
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
            {fila.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Nenhum item na fila operacional.
                </td>
              </tr>
            ) : (
              fila.map((pedido) => {
                const barco = pedido.embarcacao.editavel
                  ? pedido.embarcacao.nomeCustomizado || 'Editável'
                  : pedido.embarcacao.modelo;

                return (
                  <tr key={pedido.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-3 text-center font-medium text-slate-900">
                      {pedido.id}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-800">
                      {barco}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-700">
                      {pedido.faturamento.cliente}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {formatDateBR(pedido.prazoEntrega)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {formatDateBR(pedido.transporte.dataColeta)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      <StatusBadge status={pedido.status} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      <div className="inline-flex items-center justify-center gap-2">
                        {podeAgir && pedido.status === 'em_producao' && (
                          <button
                            type="button"
                            onClick={() => atualizarStatusPedido(pedido.id, 'barco_pronto')}
                            className="rounded-md bg-sky-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-700"
                          >
                            Marcar Barco Pronto
                          </button>
                        )}
                        {podeAgir && pedido.status === 'barco_pronto' && (
                          <button
                            type="button"
                            onClick={() => atualizarStatusPedido(pedido.id, 'aguardando_coleta')}
                            className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
                          >
                            Liberar Coleta
                          </button>
                        )}
                        {podeAgir && pedido.status === 'aguardando_coleta' && (
                          <button
                            type="button"
                            onClick={() => atualizarStatusPedido(pedido.id, 'em_transito')}
                            className="rounded-md bg-brand-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-800"
                          >
                            Confirmar Coleta
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPedidoSelecionado(pedido)}
                          title="Ver detalhes"
                          aria-label={`Ver detalhes do pedido ${pedido.id}`}
                          className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <PedidoDetalhesModal
        pedido={pedidoSelecionado}
        onClose={() => setPedidoSelecionado(null)}
      />
    </div>
  );
};
