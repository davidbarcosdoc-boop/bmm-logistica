export type PerfilUsuario = 'admin' | 'comercial' | 'producao' | 'logistica';

export type StatusPedido =
  | 'em_producao'
  | 'barco_pronto'
  | 'aguardando_coleta'
  | 'em_transito'
  | 'entregue'
  | 'ocorrencia'
  | 'cancelado';

export interface EmbarcacaoModelo {
  id: string;
  modelo: string;
  comprimento: number;
  largura: number;
  altura: number;
  peso: number;
  editavel?: boolean;
}

export interface DadosFaturamento {
  cliente: string;
  cpfCnpj: string;
  ie: string;
  endereco: string;
  bairro: string;
  cidade: string;
  uf: string;
  cep: string;
  contato1: string;
  contato2: string;
  email: string;
  formaPagamento: string;
  formaPagamentoPersonalizada?: string;
}

export interface DadosEmbarcacao {
  modeloId: string;
  modelo: string;
  nomeCustomizado?: string;
  editavel: boolean;
  comprimento: number;
  largura: number;
  altura: number;
  peso: number;
}

export interface DadosDestino {
  endereco: string;
  cidade?: string;
  uf: string;
  cep: string;
  responsavel: string;
  contato: string;
}

export interface DadosTransporte {
  transportadoraId?: string;
  transportadora: string;
  motoristaId?: string;
  motorista: string;
  contato: string;
  veiculo: string;
  placa: string;
  antt: string;
  dataColeta: string;
  previsaoEntrega: string;
}

export interface DadosValores {
  valorNfe: number;
  valorEstimado: number;
  valorFechado: number;
}

export interface Pedido {
  id: string;
  dataPedido: string;
  prazoEntrega: string;
  status: StatusPedido;
  ocorrenciaDescricao?: string;
  faturamento: DadosFaturamento;
  embarcacao: DadosEmbarcacao;
  destino: DadosDestino;
  transporte: DadosTransporte;
  valores: DadosValores;
  observacoes: string;
  observacoesInternas?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface Transportadora {
  id: string;
  nome: string;
  cnpj: string;
  contato: string;
  cidade: string;
  uf: string;
  observacoes?: string;
}

export interface MotoristaParceiro {
  id: string;
  nome: string;
  transportadoraId?: string;
  transportadoraNome?: string;
  contato: string;
  veiculo: string;
  placa: string;
  antt: string;
  observacoes?: string;
}

export interface ClienteCadastro {
  id: string;
  faturamento: Omit<DadosFaturamento, 'formaPagamento' | 'formaPagamentoPersonalizada'>;
}
