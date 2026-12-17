import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AutocompleteInput, type AutocompleteOption } from '@/components/AutocompleteInput';
import { todayISO } from '@/lib/format';
import { FORMAS_PAGAMENTO, MODELO_EDITAVEL_ID, UFS_BRASIL } from '@/lib/seed';
import { useStore } from '@/lib/store';
import type {
  DadosDestino,
  DadosEmbarcacao,
  DadosFaturamento,
  DadosTransporte,
  DadosValores,
  StatusPedido,
} from '@/types';

const ETAPAS = [
  'Pedido',
  'Embarcação',
  'Destino',
  'Transporte',
  'Valores',
  'Observações',
] as const;

type DestinoCampos = 'endereco' | 'uf' | 'cep' | 'responsavel' | 'contato';

const criarFaturamentoInicial = (): DadosFaturamento => ({
  cliente: '',
  cpfCnpj: '',
  ie: '',
  endereco: '',
  bairro: '',
  cidade: '',
  uf: 'SP',
  cep: '',
  contato1: '',
  contato2: '',
  email: '',
  formaPagamento: 'À vista',
  formaPagamentoPersonalizada: '',
});

const criarDestinoInicial = (): DadosDestino => ({
  endereco: '',
  cidade: '',
  uf: '',
  cep: '',
  responsavel: '',
  contato: '',
});

const criarTransporteInicial = (): DadosTransporte => ({
  transportadoraId: undefined,
  transportadora: '',
  motoristaId: undefined,
  motorista: '',
  contato: '',
  veiculo: '',
  placa: '',
  antt: '',
  dataColeta: '',
  previsaoEntrega: '',
});

const criarValoresInicial = (): DadosValores => ({
  valorNfe: 0,
  valorEstimado: 0,
  valorFechado: 0,
});

export const PedidosNovoPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const {
    catalogo,
    pedidos,
    clientes,
    transportadoras,
    motoristas,
    adicionarPedido,
    atualizarPedido,
  } = useStore();

  const pedidoExistente = useMemo(
    () => (id ? pedidos.find((p) => p.id === id) : undefined),
    [id, pedidos]
  );

  const modeloInicial = useMemo(
    () => catalogo.find((m) => !m.editavel) ?? catalogo[0],
    [catalogo]
  );

  const [etapa, setEtapa] = useState(0);
  const [erroValidacao, setErroValidacao] = useState('');

  const [faturamento, setFaturamento] = useState<DadosFaturamento>(criarFaturamentoInicial);
  const [embarcacao, setEmbarcacao] = useState<DadosEmbarcacao>(() => ({
    modeloId: modeloInicial.id,
    modelo: modeloInicial.modelo,
    nomeCustomizado: '',
    editavel: Boolean(modeloInicial.editavel),
    comprimento: modeloInicial.comprimento,
    largura: modeloInicial.largura,
    altura: modeloInicial.altura,
    peso: modeloInicial.peso,
  }));
  const [destino, setDestino] = useState<DadosDestino>(criarDestinoInicial);
  const [destinoTocado, setDestinoTocado] = useState<Record<DestinoCampos, boolean>>({
    endereco: false,
    uf: false,
    cep: false,
    responsavel: false,
    contato: false,
  });
  const [transporte, setTransporte] = useState<DadosTransporte>(criarTransporteInicial);
  const [valores, setValores] = useState<DadosValores>(criarValoresInicial);
  const [dataPedido, setDataPedido] = useState<string>(todayISO);
  const [prazoEntrega, setPrazoEntrega] = useState<string>('');
  const [observacoes, setObservacoes] = useState<string>('');
  const [observacoesInternas, setObservacoesInternas] = useState<string>('');
  const [statusPedido, setStatusPedido] = useState<StatusPedido>('em_producao');

  // Carrega dados ao editar pedido existente
  useEffect(() => {
    if (!pedidoExistente) return;

    const formaConhecida = (FORMAS_PAGAMENTO as readonly string[]).includes(
      pedidoExistente.faturamento.formaPagamento
    );

    setFaturamento({
      ...pedidoExistente.faturamento,
      formaPagamento: formaConhecida
        ? pedidoExistente.faturamento.formaPagamento
        : 'Editável',
      formaPagamentoPersonalizada: formaConhecida
        ? pedidoExistente.faturamento.formaPagamentoPersonalizada || ''
        : pedidoExistente.faturamento.formaPagamento,
    });
    setEmbarcacao({ ...pedidoExistente.embarcacao });
    setDestino({ ...pedidoExistente.destino });
    setDestinoTocado({
      endereco: Boolean(pedidoExistente.destino.endereco),
      uf: Boolean(pedidoExistente.destino.uf),
      cep: Boolean(pedidoExistente.destino.cep),
      responsavel: Boolean(pedidoExistente.destino.responsavel),
      contato: Boolean(pedidoExistente.destino.contato),
    });
    setTransporte({ ...pedidoExistente.transporte });
    setValores({ ...pedidoExistente.valores });
    setDataPedido(pedidoExistente.dataPedido);
    setPrazoEntrega(pedidoExistente.prazoEntrega);
    setObservacoes(pedidoExistente.observacoes);
    setObservacoesInternas(pedidoExistente.observacoesInternas || '');
    setStatusPedido(pedidoExistente.status);
  }, [pedidoExistente]);

  // Inicializa cópia independente do destino a partir do faturamento para campos ainda não editados
  const sincronizarDestinoNaoTocado = (fat: DadosFaturamento) => {
    setDestino((prev) => ({
      endereco: destinoTocado.endereco ? prev.endereco : fat.endereco,
      cidade: prev.cidade || fat.cidade,
      uf: destinoTocado.uf ? prev.uf : fat.uf,
      cep: destinoTocado.cep ? prev.cep : fat.cep,
      responsavel: destinoTocado.responsavel ? prev.responsavel : fat.cliente,
      contato: destinoTocado.contato ? prev.contato : fat.contato1,
    }));
  };

  const handleSelecionarCliente = (clienteId: string) => {
    const cli = clientes.find((c) => c.id === clienteId);
    if (!cli) return;

    const copiaFaturamento: DadosFaturamento = {
      ...cli.faturamento,
      formaPagamento: faturamento.formaPagamento,
      formaPagamentoPersonalizada: faturamento.formaPagamentoPersonalizada,
    };
    setFaturamento(copiaFaturamento);

    // Inicializa destino com cópia independente dos dados do cliente
    setDestino({
      endereco: cli.faturamento.endereco,
      cidade: cli.faturamento.cidade,
      uf: cli.faturamento.uf,
      cep: cli.faturamento.cep,
      responsavel: cli.faturamento.cliente,
      contato: cli.faturamento.contato1,
    });
    setDestinoTocado({
      endereco: false,
      uf: false,
      cep: false,
      responsavel: false,
      contato: false,
    });
  };

  const handleCampoDestino = (campo: DestinoCampos, valor: string) => {
    setDestinoTocado((prev) => ({ ...prev, [campo]: true }));
    setDestino((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSelecionarModelo = (modeloId: string) => {
    const item = catalogo.find((m) => m.id === modeloId);
    if (!item) return;

    if (item.editavel || item.id === MODELO_EDITAVEL_ID) {
      setEmbarcacao((prev) => ({
        modeloId: item.id,
        modelo: 'Editável',
        nomeCustomizado: prev.editavel ? prev.nomeCustomizado : '',
        editavel: true,
        comprimento: prev.editavel ? prev.comprimento : 0,
        largura: prev.editavel ? prev.largura : 0,
        altura: prev.editavel ? prev.altura : 0,
        peso: prev.editavel ? prev.peso : 0,
      }));
      return;
    }

    setEmbarcacao({
      modeloId: item.id,
      modelo: item.modelo,
      nomeCustomizado: '',
      editavel: false,
      comprimento: item.comprimento,
      largura: item.largura,
      altura: item.altura,
      peso: item.peso,
    });
  };

  // Opções para autocomplete da Etapa 4 (sem opções artificiais)
  const transportadoraOpcoes: AutocompleteOption[] = useMemo(
    () =>
      transportadoras.map((t) => ({
        id: t.id,
        label: t.nome,
        sublabel: [t.cidade, t.uf].filter(Boolean).join(' / ') || undefined,
      })),
    [transportadoras]
  );

  const motoristaOpcoes: AutocompleteOption[] = useMemo(() => {
    const lista = transporte.transportadoraId
      ? motoristas.filter((m) => m.transportadoraId === transporte.transportadoraId)
      : motoristas;
    return lista.map((m) => ({
      id: m.id,
      label: m.nome,
      sublabel: [m.veiculo, m.placa].filter(Boolean).join(' • ') || undefined,
    }));
  }, [motoristas, transporte.transportadoraId]);

  const handleTransportadoraTexto = (texto: string) => {
    setTransporte((prev) => {
      const correspondencia = transportadoras.find(
        (t) => t.nome.toLowerCase() === texto.trim().toLowerCase()
      );
      const trocouSelecionada =
        Boolean(prev.transportadoraId) &&
        correspondencia?.id !== prev.transportadoraId;

      if (trocouSelecionada) {
        return {
          ...prev,
          transportadora: texto,
          transportadoraId: correspondencia?.id,
          motoristaId: undefined,
          motorista: '',
          contato: '',
          veiculo: '',
          placa: '',
          antt: '',
        };
      }

      return {
        ...prev,
        transportadora: texto,
        transportadoraId: correspondencia?.id,
      };
    });
  };

  const handleTransportadoraSelecionada = (option: AutocompleteOption) => {
    setTransporte((prev) => {
      const trocou = prev.transportadoraId !== option.id;
      if (trocou) {
        return {
          ...prev,
          transportadoraId: option.id,
          transportadora: option.label,
          motoristaId: undefined,
          motorista: '',
          contato: '',
          veiculo: '',
          placa: '',
          antt: '',
        };
      }
      return {
        ...prev,
        transportadoraId: option.id,
        transportadora: option.label,
      };
    });
  };

  const handleMotoristaTexto = (texto: string) => {
    setTransporte((prev) => {
      const correspondencia = motoristas.find(
        (m) => m.nome.toLowerCase() === texto.trim().toLowerCase()
      );
      return {
        ...prev,
        motorista: texto,
        motoristaId: correspondencia?.id,
      };
    });
  };

  const handleMotoristaSelecionado = (option: AutocompleteOption) => {
    const mot = motoristas.find((m) => m.id === option.id);
    if (!mot) return;

    setTransporte((prev) => ({
      ...prev,
      motoristaId: mot.id,
      motorista: mot.nome,
      contato: mot.contato || prev.contato,
      veiculo: mot.veiculo || prev.veiculo,
      placa: mot.placa || prev.placa,
      antt: mot.antt || prev.antt,
    }));
  };

  const irParaEtapa = (indice: number) => {
    setErroValidacao('');
    if (indice === 2) {
      sincronizarDestinoNaoTocado(faturamento);
    }
    setEtapa(indice);
  };

  const validarEtapaAtual = (): boolean => {
    if (etapa === 0 && !faturamento.cliente.trim()) {
      setErroValidacao('Informe o nome do cliente para faturamento.');
      return false;
    }
    if (etapa === 1 && embarcacao.editavel && !embarcacao.nomeCustomizado?.trim()) {
      setErroValidacao('Informe o nome do barco para o modelo Editável.');
      return false;
    }
    setErroValidacao('');
    return true;
  };

  const avancar = () => {
    if (!validarEtapaAtual()) return;
    if (etapa < ETAPAS.length - 1) {
      irParaEtapa(etapa + 1);
    }
  };

  const voltar = () => {
    setErroValidacao('');
    if (etapa > 0) {
      irParaEtapa(etapa - 1);
    }
  };

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faturamento.cliente.trim()) {
      setEtapa(0);
      setErroValidacao('Informe o nome do cliente para faturamento.');
      return;
    }
    if (embarcacao.editavel && !embarcacao.nomeCustomizado?.trim()) {
      setEtapa(1);
      setErroValidacao('Informe o nome do barco para o modelo Editável.');
      return;
    }

    const formaPagamentoFinal =
      faturamento.formaPagamento === 'Editável'
        ? faturamento.formaPagamentoPersonalizada?.trim() || 'Editável'
        : faturamento.formaPagamento;

    const faturamentoFinal: DadosFaturamento = {
      ...faturamento,
      formaPagamento: formaPagamentoFinal,
    };

    const destinoFinal: DadosDestino = {
      endereco: destino.endereco.trim() || faturamentoFinal.endereco,
      cidade: destino.cidade?.trim() || faturamentoFinal.cidade,
      uf: destino.uf || faturamentoFinal.uf,
      cep: destino.cep.trim() || faturamentoFinal.cep,
      responsavel: destino.responsavel.trim() || faturamentoFinal.cliente,
      contato: destino.contato.trim() || faturamentoFinal.contato1,
    };

    const embarcacaoFinal: DadosEmbarcacao = {
      ...embarcacao,
      modelo: embarcacao.editavel
        ? embarcacao.nomeCustomizado?.trim() || 'Editável'
        : embarcacao.modelo,
    };

    const payload = {
      dataPedido: dataPedido || todayISO(),
      prazoEntrega,
      status: statusPedido,
      faturamento: faturamentoFinal,
      embarcacao: embarcacaoFinal,
      destino: destinoFinal,
      transporte: { ...transporte },
      valores: { ...valores },
      observacoes: observacoes.trim(),
      observacoesInternas: observacoesInternas.trim() || undefined,
    };

    if (pedidoExistente) {
      atualizarPedido(pedidoExistente.id, payload);
    } else {
      adicionarPedido(payload);
    }

    navigate('/pedidos');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {pedidoExistente ? `Editar Pedido ${pedidoExistente.id}` : 'Novo Pedido'}
          </h1>
          <p className="text-sm text-slate-600">
            Etapa {etapa + 1} de {ETAPAS.length} — {ETAPAS[etapa]}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/pedidos')}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
        >
          Voltar para Pedidos
        </button>
      </div>

      {/* Indicador de progresso das 6 etapas */}
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-6">
        {ETAPAS.map((nome, idx) => {
          const ativo = idx === etapa;
          const concluido = idx < etapa;
          return (
            <li key={nome}>
              <button
                type="button"
                onClick={() => irParaEtapa(idx)}
                className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                  ativo
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : concluido
                    ? 'border-brand-200 bg-brand-50 text-brand-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {concluido ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <span>{idx + 1}.</span>
                )}
                <span className="truncate">{nome}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {erroValidacao && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {erroValidacao}
        </div>
      )}

      <form
        onSubmit={handleSalvar}
        className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        {/* ETAPA 1 — Pedido: Dados para faturamento */}
        {etapa === 0 && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Dados para faturamento
              </h2>
              {clientes.length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleSelecionarCliente(e.target.value);
                  }}
                  aria-label="Carregar cliente cadastrado"
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-brand-600 focus:outline-none"
                >
                  <option value="">Preencher com cliente cadastrado...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.faturamento.cliente}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  1. Cliente *
                </label>
                <input
                  type="text"
                  required
                  value={faturamento.cliente}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, cliente: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  2. CPF/CNPJ
                </label>
                <input
                  type="text"
                  value={faturamento.cpfCnpj}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, cpfCnpj: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  3. I/E
                </label>
                <input
                  type="text"
                  value={faturamento.ie}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, ie: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  4. Endereço
                </label>
                <input
                  type="text"
                  value={faturamento.endereco}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, endereco: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  5. Bairro
                </label>
                <input
                  type="text"
                  value={faturamento.bairro}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, bairro: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  6. Cidade
                </label>
                <input
                  type="text"
                  value={faturamento.cidade}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, cidade: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  7. UF
                </label>
                <select
                  value={faturamento.uf}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, uf: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                >
                  {UFS_BRASIL.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  8. CEP
                </label>
                <input
                  type="text"
                  value={faturamento.cep}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, cep: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  9. Contato 1
                </label>
                <input
                  type="text"
                  value={faturamento.contato1}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, contato1: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  10. Contato 2
                </label>
                <input
                  type="text"
                  value={faturamento.contato2}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, contato2: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  11. Email
                </label>
                <input
                  type="email"
                  value={faturamento.email}
                  onChange={(e) =>
                    setFaturamento((f) => ({ ...f, email: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  12. Forma de Pagamento
                </label>
                <select
                  value={faturamento.formaPagamento}
                  onChange={(e) =>
                    setFaturamento((f) => ({
                      ...f,
                      formaPagamento: e.target.value,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                >
                  {FORMAS_PAGAMENTO.map((forma) => (
                    <option key={forma} value={forma}>
                      {forma}
                    </option>
                  ))}
                </select>
              </div>

              {faturamento.formaPagamento === 'Editável' && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Forma de pagamento personalizada
                  </label>
                  <input
                    type="text"
                    value={faturamento.formaPagamentoPersonalizada || ''}
                    placeholder="Informe a condição personalizada"
                    onChange={(e) =>
                      setFaturamento((f) => ({
                        ...f,
                        formaPagamentoPersonalizada: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ETAPA 2 — Embarcação */}
        {etapa === 1 && (
          <div className="space-y-5">
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Embarcação
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Modelo da embarcação
                </label>
                <select
                  value={embarcacao.modeloId}
                  onChange={(e) => handleSelecionarModelo(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                >
                  {catalogo.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.modelo}
                    </option>
                  ))}
                </select>
              </div>

              {embarcacao.editavel && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Nome do barco *
                  </label>
                  <input
                    type="text"
                    value={embarcacao.nomeCustomizado || ''}
                    onChange={(e) =>
                      setEmbarcacao((prev) => ({
                        ...prev,
                        nomeCustomizado: e.target.value,
                      }))
                    }
                    placeholder="Digite o nome do barco"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Comprimento (m)
                </label>
                <input
                  type="number"
                  step="0.01"
                  readOnly={!embarcacao.editavel}
                  value={embarcacao.comprimento}
                  onChange={(e) =>
                    setEmbarcacao((prev) => ({
                      ...prev,
                      comprimento: Number(e.target.value) || 0,
                    }))
                  }
                  className={`w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none ${
                    !embarcacao.editavel ? 'bg-slate-50 text-slate-700' : 'bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Largura (m)
                </label>
                <input
                  type="number"
                  step="0.01"
                  readOnly={!embarcacao.editavel}
                  value={embarcacao.largura}
                  onChange={(e) =>
                    setEmbarcacao((prev) => ({
                      ...prev,
                      largura: Number(e.target.value) || 0,
                    }))
                  }
                  className={`w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none ${
                    !embarcacao.editavel ? 'bg-slate-50 text-slate-700' : 'bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Altura (m)
                </label>
                <input
                  type="number"
                  step="0.01"
                  readOnly={!embarcacao.editavel}
                  value={embarcacao.altura}
                  onChange={(e) =>
                    setEmbarcacao((prev) => ({
                      ...prev,
                      altura: Number(e.target.value) || 0,
                    }))
                  }
                  className={`w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none ${
                    !embarcacao.editavel ? 'bg-slate-50 text-slate-700' : 'bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  step="1"
                  readOnly={!embarcacao.editavel}
                  value={embarcacao.peso}
                  onChange={(e) =>
                    setEmbarcacao((prev) => ({
                      ...prev,
                      peso: Number(e.target.value) || 0,
                    }))
                  }
                  className={`w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none ${
                    !embarcacao.editavel ? 'bg-slate-50 text-slate-700' : 'bg-white'
                  }`}
                />
              </div>
            </div>
          </div>
        )}

        {/* ETAPA 3 — Destino (cópia independente do faturamento) */}
        {etapa === 2 && (
          <div className="space-y-5">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">Destino</h2>
              <p className="text-xs text-slate-500">
                Preenchido inicialmente com os dados do pedido. Alterações aqui não modificam o faturamento.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Endereço
                </label>
                <input
                  type="text"
                  value={destino.endereco}
                  onChange={(e) => handleCampoDestino('endereco', e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  UF
                </label>
                <select
                  value={destino.uf || faturamento.uf}
                  onChange={(e) => handleCampoDestino('uf', e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                >
                  {UFS_BRASIL.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  CEP
                </label>
                <input
                  type="text"
                  value={destino.cep}
                  onChange={(e) => handleCampoDestino('cep', e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Responsável
                </label>
                <input
                  type="text"
                  value={destino.responsavel}
                  onChange={(e) => handleCampoDestino('responsavel', e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Contato
                </label>
                <input
                  type="text"
                  value={destino.contato}
                  onChange={(e) => handleCampoDestino('contato', e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ETAPA 4 — Transporte */}
        {etapa === 3 && (
          <div className="space-y-5">
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Transporte
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AutocompleteInput
                label="1. Transportadora"
                value={transporte.transportadora}
                placeholder="Digite ou escolha uma transportadora"
                options={transportadoraOpcoes}
                align="right"
                onValueChange={handleTransportadoraTexto}
                onSelectOption={handleTransportadoraSelecionada}
              />

              <AutocompleteInput
                label="2. Motorista"
                value={transporte.motorista}
                placeholder="Digite ou escolha um motorista"
                options={motoristaOpcoes}
                align="right"
                onValueChange={handleMotoristaTexto}
                onSelectOption={handleMotoristaSelecionado}
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  3. Contato
                </label>
                <input
                  type="text"
                  value={transporte.contato}
                  onChange={(e) =>
                    setTransporte((prev) => ({ ...prev, contato: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  4. Veículo
                </label>
                <input
                  type="text"
                  value={transporte.veiculo}
                  onChange={(e) =>
                    setTransporte((prev) => ({ ...prev, veiculo: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  5. Placa
                </label>
                <input
                  type="text"
                  value={transporte.placa}
                  onChange={(e) =>
                    setTransporte((prev) => ({
                      ...prev,
                      placa: e.target.value.toUpperCase(),
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  6. ANTT
                </label>
                <input
                  type="text"
                  value={transporte.antt}
                  onChange={(e) =>
                    setTransporte((prev) => ({ ...prev, antt: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  7. Data de coleta
                </label>
                <input
                  type="date"
                  value={transporte.dataColeta}
                  onChange={(e) =>
                    setTransporte((prev) => ({ ...prev, dataColeta: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  8. Previsão de entrega
                </label>
                <input
                  type="date"
                  value={transporte.previsaoEntrega}
                  onChange={(e) =>
                    setTransporte((prev) => ({
                      ...prev,
                      previsaoEntrega: e.target.value,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ETAPA 5 — Valores */}
        {etapa === 4 && (
          <div className="space-y-5">
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Valores
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Valor da NFe (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={valores.valorNfe}
                  onChange={(e) =>
                    setValores((prev) => ({
                      ...prev,
                      valorNfe: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Valor estimado (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={valores.valorEstimado}
                  onChange={(e) =>
                    setValores((prev) => ({
                      ...prev,
                      valorEstimado: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Valor fechado (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={valores.valorFechado}
                  onChange={(e) =>
                    setValores((prev) => ({
                      ...prev,
                      valorFechado: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ETAPA 6 — Observações */}
        {etapa === 5 && (
          <div className="space-y-5">
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Observações
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Data do pedido
                </label>
                <input
                  type="date"
                  value={dataPedido}
                  onChange={(e) => setDataPedido(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Prazo de entrega
                </label>
                <input
                  type="date"
                  value={prazoEntrega}
                  onChange={(e) => setPrazoEntrega(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Observações de entrega / operação
                </label>
                <textarea
                  rows={3}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Orientações gerais de entrega, horários ou restrições..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Observações internas
                </label>
                <textarea
                  rows={2}
                  value={observacoesInternas}
                  onChange={(e) => setObservacoesInternas(e.target.value)}
                  placeholder="Anotações internas da equipe..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Navegação entre etapas */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
          <button
            type="button"
            disabled={etapa === 0}
            onClick={voltar}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>

          {etapa < ETAPAS.length - 1 ? (
            <button
              type="button"
              onClick={avancar}
              className="inline-flex items-center gap-1 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
            >
              Próxima
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Check className="h-4 w-4" />
              {pedidoExistente ? 'Salvar alterações' : 'Salvar Pedido'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
