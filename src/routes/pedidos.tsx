import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PedidoDetalhesModal } from '@/components/PedidoDetalhesModal';
import { TabelaPedidos } from '@/components/pedido';
import { canEditPedidos } from '@/lib/nav';
import { useStore } from '@/lib/store';
import type { Pedido } from '@/types';

export const PedidosPage: React.FC = () => {
  const { pedidos, perfil, excluirPedido } = useStore();
  const navigate = useNavigate();
  const [busca, setBusca] = useState('');
  const [pedidoSelecionado, setPedidoSelecionado] = useState<Pedido | null>(null);

  const podeEditar = canEditPedidos(perfil);

  const pedidosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return pedidos;
    return pedidos.filter((p) => {
      const barco = p.embarcacao.editavel
        ? p.embarcacao.nomeCustomizado || 'Editável'
        : p.embarcacao.modelo;
      const destino = `${p.destino.cidade || p.faturamento.cidade} ${p.destino.uf || p.faturamento.uf}`;
      return (
        p.id.toLowerCase().includes(q) ||
        p.faturamento.cliente.toLowerCase().includes(q) ||
        barco.toLowerCase().includes(q) ||
        destino.toLowerCase().includes(q)
      );
    });
  }, [pedidos, busca]);

  const handleExcluir = (pedido: Pedido) => {
    if (window.confirm(`Deseja excluir o pedido ${pedido.id} (${pedido.faturamento.cliente})?`)) {
      excluirPedido(pedido.id);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Pedidos</h1>
          <p className="text-sm text-slate-600">
            Controle de pedidos cadastrados, embarcações e valores.
          </p>
        </div>
        {podeEditar && (
          <Link
            to="/pedidos/novo"
            className="inline-flex items-center justify-center rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800"
          >
            + Novo Pedido
          </Link>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por ID, cliente, barco ou destino..."
          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <TabelaPedidos
        pedidos={pedidosFiltrados}
        podeEditar={podeEditar}
        onVerDetalhes={(p) => setPedidoSelecionado(p)}
        onEditar={(p) => navigate(`/pedidos/${p.id}/editar`)}
        onExcluir={handleExcluir}
      />

      <PedidoDetalhesModal
        pedido={pedidoSelecionado}
        onClose={() => setPedidoSelecionado(null)}
      />
    </div>
  );
};
