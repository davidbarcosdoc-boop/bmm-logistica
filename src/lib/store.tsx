import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CATALOGO_VERSAO,
  CLIENTES_SEED,
  EMBARCACOES_CATALOGO,
  MOTORISTAS_SEED,
  PEDIDOS_SEED,
  TRANSPORTADORAS_SEED,
} from '@/lib/seed';
import type {
  ClienteCadastro,
  EmbarcacaoModelo,
  MotoristaParceiro,
  Pedido,
  PerfilUsuario,
  StatusPedido,
  Transportadora,
} from '@/types';

const STORAGE_KEYS = {
  pedidos: 'bmm_logistica_pedidos_v1',
  transportadoras: 'bmm_logistica_transportadoras_v1',
  motoristas: 'bmm_logistica_motoristas_v1',
  clientes: 'bmm_logistica_clientes_v1',
  catalogo: 'bmm_logistica_catalogo_embarcacoes',
  catalogoVersao: 'bmm_logistica_catalogo_versao',
  perfil: 'bmm_logistica_perfil_ativo',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Falha silenciosa se o storage estiver bloqueado/cheio
  }
}

/**
 * Migra somente o catálogo mestre quando a versão muda, preservando pedidos e cadastros locais.
 */
function loadCatalogoWithMigration(): EmbarcacaoModelo[] {
  try {
    const versaoSalva = Number(localStorage.getItem(STORAGE_KEYS.catalogoVersao) || '0');
    const catalogoSalvo = localStorage.getItem(STORAGE_KEYS.catalogo);
    if (versaoSalva !== CATALOGO_VERSAO || !catalogoSalvo) {
      localStorage.setItem(STORAGE_KEYS.catalogo, JSON.stringify(EMBARCACOES_CATALOGO));
      localStorage.setItem(STORAGE_KEYS.catalogoVersao, String(CATALOGO_VERSAO));
      return EMBARCACOES_CATALOGO;
    }
    return JSON.parse(catalogoSalvo) as EmbarcacaoModelo[];
  } catch {
    return EMBARCACOES_CATALOGO;
  }
}

function nextPedidoId(pedidos: Pedido[]): string {
  const maxNum = pedidos.reduce((max, pedido) => {
    const match = /^BMM-(\d+)$/i.exec(pedido.id.trim());
    if (!match) return max;
    const num = Number(match[1]);
    return Number.isFinite(num) && num > max ? num : max;
  }, 1000);
  return `BMM-${maxNum + 1}`;
}

export type NovoPedidoInput = Omit<Pedido, 'id' | 'criadoEm' | 'atualizadoEm'>;

interface StoreContextValue {
  perfil: PerfilUsuario;
  setPerfil: (perfil: PerfilUsuario) => void;
  catalogo: EmbarcacaoModelo[];
  pedidos: Pedido[];
  transportadoras: Transportadora[];
  motoristas: MotoristaParceiro[];
  clientes: ClienteCadastro[];
  adicionarPedido: (input: NovoPedidoInput) => Pedido;
  atualizarPedido: (id: string, patch: Partial<Pedido>) => void;
  atualizarStatusPedido: (
    id: string,
    status: StatusPedido,
    ocorrenciaDescricao?: string
  ) => void;
  excluirPedido: (id: string) => void;
  salvarTransportadora: (item: Omit<Transportadora, 'id'> & { id?: string }) => Transportadora;
  excluirTransportadora: (id: string) => void;
  salvarMotorista: (item: Omit<MotoristaParceiro, 'id'> & { id?: string }) => MotoristaParceiro;
  excluirMotorista: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [perfil, setPerfilState] = useState<PerfilUsuario>(() =>
    readStorage<PerfilUsuario>(STORAGE_KEYS.perfil, 'admin')
  );
  const [catalogo] = useState<EmbarcacaoModelo[]>(() => loadCatalogoWithMigration());
  const [pedidos, setPedidos] = useState<Pedido[]>(() =>
    readStorage<Pedido[]>(STORAGE_KEYS.pedidos, PEDIDOS_SEED)
  );
  const [transportadoras, setTransportadoras] = useState<Transportadora[]>(() =>
    readStorage<Transportadora[]>(STORAGE_KEYS.transportadoras, TRANSPORTADORAS_SEED)
  );
  const [motoristas, setMotoristas] = useState<MotoristaParceiro[]>(() =>
    readStorage<MotoristaParceiro[]>(STORAGE_KEYS.motoristas, MOTORISTAS_SEED)
  );
  const [clientes, setClientes] = useState<ClienteCadastro[]>(() =>
    readStorage<ClienteCadastro[]>(STORAGE_KEYS.clientes, CLIENTES_SEED)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.perfil, perfil);
  }, [perfil]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.pedidos, pedidos);
  }, [pedidos]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.transportadoras, transportadoras);
  }, [transportadoras]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.motoristas, motoristas);
  }, [motoristas]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.clientes, clientes);
  }, [clientes]);

  const value = useMemo<StoreContextValue>(() => {
    const setPerfil = (novoPerfil: PerfilUsuario) => setPerfilState(novoPerfil);

    const adicionarPedido = (input: NovoPedidoInput): Pedido => {
      const now = new Date().toISOString();
      const novoPedido: Pedido = {
        ...input,
        id: nextPedidoId(pedidos),
        criadoEm: now,
        atualizadoEm: now,
      };
      setPedidos((prev) => [novoPedido, ...prev]);

      // Registra cliente se ainda não estiver na lista de autocomplete (cópia independente)
      const nomeCliente = input.faturamento.cliente.trim();
      if (nomeCliente) {
        setClientes((prev) => {
          const existe = prev.some(
            (c) => c.faturamento.cliente.trim().toLowerCase() === nomeCliente.toLowerCase()
          );
          if (existe) return prev;
          const { formaPagamento: _fp, formaPagamentoPersonalizada: _fpp, ...dadosCliente } =
            input.faturamento;
          return [
            ...prev,
            {
              id: `cli-${Date.now()}`,
              faturamento: { ...dadosCliente },
            },
          ];
        });
      }

      return novoPedido;
    };

    const atualizarPedido = (id: string, patch: Partial<Pedido>) => {
      const now = new Date().toISOString();
      setPedidos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch, atualizadoEm: now } : p))
      );
    };

    const atualizarStatusPedido = (
      id: string,
      status: StatusPedido,
      ocorrenciaDescricao?: string
    ) => {
      const now = new Date().toISOString();
      setPedidos((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status,
                ocorrenciaDescricao:
                  status === 'ocorrencia'
                    ? ocorrenciaDescricao ?? p.ocorrenciaDescricao
                    : status === 'entregue' || status === 'cancelado'
                    ? undefined
                    : p.ocorrenciaDescricao,
                atualizadoEm: now,
              }
            : p
        )
      );
    };

    const excluirPedido = (id: string) => {
      setPedidos((prev) => prev.filter((p) => p.id !== id));
    };

    const salvarTransportadora = (
      item: Omit<Transportadora, 'id'> & { id?: string }
    ): Transportadora => {
      if (item.id) {
        const atualizada: Transportadora = { ...item, id: item.id };
        setTransportadoras((prev) =>
          prev.map((t) => (t.id === item.id ? atualizada : t))
        );
        return atualizada;
      }
      const nova: Transportadora = { ...item, id: `tr-${Date.now()}` };
      setTransportadoras((prev) => [nova, ...prev]);
      return nova;
    };

    const excluirTransportadora = (id: string) => {
      setTransportadoras((prev) => prev.filter((t) => t.id !== id));
    };

    const salvarMotorista = (
      item: Omit<MotoristaParceiro, 'id'> & { id?: string }
    ): MotoristaParceiro => {
      if (item.id) {
        const atualizado: MotoristaParceiro = { ...item, id: item.id };
        setMotoristas((prev) =>
          prev.map((m) => (m.id === item.id ? atualizado : m))
        );
        return atualizado;
      }
      const novo: MotoristaParceiro = { ...item, id: `mot-${Date.now()}` };
      setMotoristas((prev) => [novo, ...prev]);
      return novo;
    };

    const excluirMotorista = (id: string) => {
      setMotoristas((prev) => prev.filter((m) => m.id !== id));
    };

    return {
      perfil,
      setPerfil,
      catalogo,
      pedidos,
      transportadoras,
      motoristas,
      clientes,
      adicionarPedido,
      atualizarPedido,
      atualizarStatusPedido,
      excluirPedido,
      salvarTransportadora,
      excluirTransportadora,
      salvarMotorista,
      excluirMotorista,
    };
  }, [perfil, catalogo, pedidos, transportadoras, motoristas, clientes]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore deve ser usado dentro de StoreProvider.');
  }
  return ctx;
}
