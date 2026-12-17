import React from 'react';
import { X } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { formatCurrency, formatDateBR, formatMeasure } from '@/lib/format';
import type { Pedido } from '@/types';

interface PedidoDetalhesModalProps {
  pedido: Pedido | null;
  onClose: () => void;
}

export const PedidoDetalhesModal: React.FC<PedidoDetalhesModalProps> = ({
  pedido,
  onClose,
}) => {
  if (!pedido) return null;

  const destinoCidade = pedido.destino.cidade || pedido.faturamento.cidade;
  const destinoUf = pedido.destino.uf || pedido.faturamento.uf;
  const destinoEndereco = pedido.destino.endereco || pedido.faturamento.endereco;
  const destinoCep = pedido.destino.cep || pedido.faturamento.cep;
  const destinoResponsavel = pedido.destino.responsavel || pedido.faturamento.cliente;
  const destinoContato = pedido.destino.contato || pedido.faturamento.contato1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-slate-900">
              Pedido {pedido.id}
            </h2>
            <StatusBadge status={pedido.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6 text-sm">
          {pedido.status === 'ocorrencia' && pedido.ocorrenciaDescricao && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
              <span className="font-semibold">Ocorrência aberta: </span>
              {pedido.ocorrenciaDescricao}
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Dados para faturamento
              </h3>
              <dl className="space-y-1 text-slate-700">
                <div><dt className="inline font-medium">Cliente:</dt> {pedido.faturamento.cliente}</div>
                <div><dt className="inline font-medium">CPF/CNPJ:</dt> {pedido.faturamento.cpfCnpj || '—'}</div>
                <div><dt className="inline font-medium">I/E:</dt> {pedido.faturamento.ie || '—'}</div>
                <div>
                  <dt className="inline font-medium">Endereço:</dt>{' '}
                  {[pedido.faturamento.endereco, pedido.faturamento.bairro].filter(Boolean).join(' - ') || '—'}
                </div>
                <div>
                  <dt className="inline font-medium">Cidade/UF:</dt>{' '}
                  {[pedido.faturamento.cidade, pedido.faturamento.uf].filter(Boolean).join(' / ') || '—'}
                  {pedido.faturamento.cep ? ` • CEP ${pedido.faturamento.cep}` : ''}
                </div>
                <div><dt className="inline font-medium">Contato 1:</dt> {pedido.faturamento.contato1 || '—'}</div>
                <div><dt className="inline font-medium">Contato 2:</dt> {pedido.faturamento.contato2 || '—'}</div>
                <div><dt className="inline font-medium">Email:</dt> {pedido.faturamento.email || '—'}</div>
                <div><dt className="inline font-medium">Forma de Pagamento:</dt> {pedido.faturamento.formaPagamento || '—'}</div>
              </dl>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Embarcação
                </h3>
                <dl className="space-y-1 text-slate-700">
                  <div>
                    <dt className="inline font-medium">Modelo:</dt>{' '}
                    {pedido.embarcacao.editavel
                      ? pedido.embarcacao.nomeCustomizado || 'Editável'
                      : pedido.embarcacao.modelo}
                  </div>
                  <div>
                    <dt className="inline font-medium">Dimensões (C × L × A):</dt>{' '}
                    {formatMeasure(pedido.embarcacao.comprimento)} m ×{' '}
                    {formatMeasure(pedido.embarcacao.largura)} m ×{' '}
                    {formatMeasure(pedido.embarcacao.altura)} m
                  </div>
                  <div><dt className="inline font-medium">Peso:</dt> {pedido.embarcacao.peso} kg</div>
                </dl>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Destino
                </h3>
                <dl className="space-y-1 text-slate-700">
                  <div><dt className="inline font-medium">Endereço:</dt> {destinoEndereco || '—'}</div>
                  <div>
                    <dt className="inline font-medium">Cidade/UF:</dt>{' '}
                    {[destinoCidade, destinoUf].filter(Boolean).join(' / ') || '—'}
                    {destinoCep ? ` • CEP ${destinoCep}` : ''}
                  </div>
                  <div><dt className="inline font-medium">Responsável:</dt> {destinoResponsavel || '—'}</div>
                  <div><dt className="inline font-medium">Contato:</dt> {destinoContato || '—'}</div>
                </dl>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Transporte
              </h3>
              <dl className="space-y-1 text-slate-700">
                <div><dt className="inline font-medium">Transportadora:</dt> {pedido.transporte.transportadora || '—'}</div>
                <div><dt className="inline font-medium">Motorista:</dt> {pedido.transporte.motorista || '—'}</div>
                <div><dt className="inline font-medium">Contato:</dt> {pedido.transporte.contato || '—'}</div>
                <div><dt className="inline font-medium">Veículo:</dt> {pedido.transporte.veiculo || '—'}</div>
                <div><dt className="inline font-medium">Placa:</dt> {pedido.transporte.placa || '—'}</div>
                <div><dt className="inline font-medium">ANTT:</dt> {pedido.transporte.antt || '—'}</div>
                <div><dt className="inline font-medium">Data de coleta:</dt> {formatDateBR(pedido.transporte.dataColeta)}</div>
                <div><dt className="inline font-medium">Previsão de entrega:</dt> {formatDateBR(pedido.transporte.previsaoEntrega)}</div>
              </dl>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Prazos e Valores
              </h3>
              <dl className="space-y-1 text-slate-700">
                <div><dt className="inline font-medium">Data do pedido:</dt> {formatDateBR(pedido.dataPedido)}</div>
                <div><dt className="inline font-medium">Prazo de entrega:</dt> {formatDateBR(pedido.prazoEntrega)}</div>
                <div><dt className="inline font-medium">Valor da NFe:</dt> {formatCurrency(pedido.valores.valorNfe)}</div>
                <div><dt className="inline font-medium">Valor estimado do frete:</dt> {formatCurrency(pedido.valores.valorEstimado)}</div>
                <div><dt className="inline font-medium">Valor fechado do frete:</dt> {formatCurrency(pedido.valores.valorFechado)}</div>
              </dl>
            </div>
          </section>

          {(pedido.observacoes || pedido.observacoesInternas) && (
            <section className="border-t border-slate-200 pt-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Observações
              </h3>
              {pedido.observacoes && <p className="text-slate-700">{pedido.observacoes}</p>}
              {pedido.observacoesInternas && (
                <p className="mt-1 text-xs text-slate-500">
                  Internas: {pedido.observacoesInternas}
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
