import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, Search, Truck } from 'lucide-react';
import { PedidoDetalhesModal } from '@/components/PedidoDetalhesModal';
import { StatusBadge } from '@/components/StatusBadge';
import { formatCurrency } from '@/lib/format';
import { canEditLogistica } from '@/lib/nav';
import { useStore } from '@/lib/store';
import type { Pedido } from '@/types';

/**
 * Tabela operacional de Fretes Fechados:
 * ID | Transportadora | Contato | Motorista | Contato | Destino | Valor Fechado | Status | Ações
 * Sem contagens automáticas. Usa status do pedido/frete. Cabeçalhos e valores centralizados.
 */
export const TransportesPage: React.FC = () => {
  const { pedidos, transportadoras, motoristas, perfil, atualizarStatusPedido } = useStore();
  const [busca, setBusca] = useState('');
  const [pedidoSelecionado, setPedidoSelecionado] = useState<Pedido | null>(null);

  const podeEditar = canEditLogistica(perfil);

  const fretes = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return pedidos.filter((p) => {
      const temFrete =
        Boolean(p.transporte.transportadora) ||
        Boolean(p.transporte.motorista) ||
        p.valores.valorFechado > 0 ||
        p.status === 'aguardando_coleta' ||
        p.status === 'em_transito' ||
        p.status === 'entregue' ||
        p.status === 'ocorrencia';

      if (!temFrete) return false;
      if (!q) return true;

      const destino = `${p.destino.cidade || p.faturamento.cidade} ${p.destino.uf || p.faturamento.uf}`;
      return (
        p.id.toLowerCase().includes(q) ||
        p.transporte.transportadora.toLowerCase().includes(q) ||
        p.transporte.motorista.toLowerCase().includes(q) ||
        destino.toLowerCase().includes(q)
      );
    });
  }, [pedidos, busca]);

  const resolverContatoTransportadora = (pedido: Pedido): string => {
    if (pedido.transporte.transportadoraId) {
      const tr = transportadoras.find((t) => t.id === pedido.transporte.transportadoraId);
      if (tr?.contato) return tr.contato;
    }
    const trPorNome = transportadoras.find(
      (t) => t.nome.toLowerCase() === pedido.transporte.transportadora.trim().toLowerCase()
    );
    return trPorNome?.contato || '—';
  };

  const resolverContatoMotorista = (pedido: Pedido): string => {
    if (pedido.transporte.contato) return pedido.transporte.contato;
    if (pedido.transporte.motoristaId) {
      const mot = motoristas.find((m) => m.id === pedido.transporte.motoristaId);
      if (mot?.contato) return mot.contato;
    }
    return '—';
  };

  const handleOcorrencia = (pedido: Pedido) => {
    const desc = window.prompt(
      `Descreva a ocorrência para o pedido ${pedido.id}:`,
      pedido.ocorrenciaDescricao || ''
    );
    if (desc !== null && desc.trim()) {
      atualizarStatusPedido(pedido.id, 'ocorrencia', desc.trim());
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Fretes Fechados</h1>
        <p className="text-sm text-slate-600">
          Tabela operacional de fretes contratados e status de entrega.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por ID, transportadora, motorista ou destino..."
          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      {/* Desktop */}
      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm md:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                ID
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transportadora
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Contato
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Motorista
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Contato
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Destino
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Valor Fechado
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
            {fretes.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                  Nenhum frete registrado.
                </td>
              </tr>
            ) : (
              fretes.map((pedido) => {
                const contatoTr = resolverContatoTransportadora(pedido);
                const contatoMot = resolverContatoMotorista(pedido);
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
                      {pedido.transporte.transportadora || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {contatoTr}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-800">
                      {pedido.transporte.motorista || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {contatoMot}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {destino || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center font-medium text-slate-900">
                      {formatCurrency(pedido.valores.valorFechado)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      <StatusBadge status={pedido.status} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      <div className="inline-flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPedidoSelecionado(pedido)}
                          title="Ver detalhes"
                          aria-label={`Ver detalhes do frete ${pedido.id}`}
                          className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {podeEditar && pedido.status === 'aguardando_coleta' && (
                          <button
                            type="button"
                            onClick={() => atualizarStatusPedido(pedido.id, 'em_transito')}
                            title="Iniciar trânsito"
                            aria-label={`Marcar ${pedido.id} em trânsito`}
                            className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                          >
                            <Truck className="h-4 w-4" />
                          </button>
                        )}
                        {podeEditar &&
                          (pedido.status === 'em_transito' || pedido.status === 'ocorrencia') && (
                            <button
                              type="button"
                              onClick={() => atualizarStatusPedido(pedido.id, 'entregue')}
                              title="Confirmar entrega"
                              aria-label={`Confirmar entrega de ${pedido.id}`}
                              className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                        {podeEditar &&
                          pedido.status !== 'entregue' &&
                          pedido.status !== 'cancelado' && (
                            <button
                              type="button"
                              onClick={() => handleOcorrencia(pedido)}
                              title="Registrar ocorrência"
                              aria-label={`Registrar ocorrência em ${pedido.id}`}
                              className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <AlertCircle className="h-4 w-4" />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Versão Mobile Enxuta */}
      <div className="space-y-3 md:hidden">
        {fretes.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Nenhum frete registrado.
          </div>
        ) : (
          fretes.map((pedido) => {
            const destino = [
              pedido.destino.cidade || pedido.faturamento.cidade,
              pedido.destino.uf || pedido.faturamento.uf,
            ]
              .filter(Boolean)
              .join(' / ');

            return (
              <div
                key={pedido.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{pedido.id}</span>
                  <StatusBadge status={pedido.status} />
                </div>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <div>
                    <span className="font-medium text-slate-800">Transportadora:</span>{' '}
                    {pedido.transporte.transportadora || '—'}
                  </div>
                  <div>
                    <span className="font-medium text-slate-800">Motorista:</span>{' '}
                    {pedido.transporte.motorista || '—'}
                  </div>
                  <div>
                    <span className="font-medium text-slate-800">Destino:</span> {destino || '—'}
                  </div>
                  <div>
                    <span className="font-medium text-slate-800">Valor Fechado:</span>{' '}
                    {formatCurrency(pedido.valores.valorFechado)}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={() => setPedidoSelecionado(pedido)}
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    Detalhes
                  </button>
                  {podeEditar &&
                    (pedido.status === 'em_transito' || pedido.status === 'ocorrencia') && (
                      <button
                        type="button"
                        onClick={() => atualizarStatusPedido(pedido.id, 'entregue')}
                        className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white"
                      >
                        Entregue
                      </button>
                    )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <PedidoDetalhesModal
        pedido={pedidoSelecionado}
        onClose={() => setPedidoSelecionado(null)}
      />
    </div>
  );
};
