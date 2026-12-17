import React from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatDateBR } from '@/lib/format';
import type { Pedido } from '@/types';

interface TabelaPedidosProps {
  pedidos: Pedido[];
  podeEditar: boolean;
  onVerDetalhes: (pedido: Pedido) => void;
  onEditar: (pedido: Pedido) => void;
  onExcluir: (pedido: Pedido) => void;
}

/**
 * Tabela oficial de Pedidos:
 * ID | Data do Pedido | Prazo de Entrega | Cliente | Contato | Barco | Destino | Valor da NFe | Valor do Frete | Ações
 * Cabeçalhos e valores centralizados.
 */
export const TabelaPedidos: React.FC<TabelaPedidosProps> = ({
  pedidos,
  podeEditar,
  onVerDetalhes,
  onEditar,
  onExcluir,
}) => {
  if (pedidos.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Nenhum pedido encontrado.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              ID
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Data do Pedido
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Prazo de Entrega
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Cliente
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Contato
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Barco
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Destino
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Valor da NFe
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Valor do Frete
            </th>
            <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {pedidos.map((pedido) => {
            const barcoNome = pedido.embarcacao.editavel
              ? pedido.embarcacao.nomeCustomizado || 'Editável'
              : pedido.embarcacao.modelo;
            const cidadeDestino = pedido.destino.cidade || pedido.faturamento.cidade;
            const ufDestino = pedido.destino.uf || pedido.faturamento.uf;
            const destinoFormatado = [cidadeDestino, ufDestino].filter(Boolean).join(' / ') || '—';
            const contato = pedido.faturamento.contato1 || pedido.destino.contato || '—';
            const valorFrete =
              pedido.valores.valorFechado > 0
                ? pedido.valores.valorFechado
                : pedido.valores.valorEstimado;

            return (
              <tr key={pedido.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-3 text-center font-medium text-slate-900">
                  {pedido.id}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                  {formatDateBR(pedido.dataPedido)}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                  {formatDateBR(pedido.prazoEntrega)}
                </td>
                <td className="px-3 py-3 text-center text-slate-800">
                  {pedido.faturamento.cliente || '—'}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                  {contato}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                  {barcoNome}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                  {destinoFormatado}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-800">
                  {formatCurrency(pedido.valores.valorNfe)}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-slate-800">
                  {formatCurrency(valorFrete)}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center">
                  <div className="inline-flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => onVerDetalhes(pedido)}
                      title="Ver detalhes"
                      aria-label={`Ver detalhes do pedido ${pedido.id}`}
                      className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    {podeEditar && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditar(pedido)}
                          title="Editar pedido"
                          aria-label={`Editar pedido ${pedido.id}`}
                          className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onExcluir(pedido)}
                          title="Excluir pedido"
                          aria-label={`Excluir pedido ${pedido.id}`}
                          className="rounded p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
