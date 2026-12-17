import type { StatusPedido } from '@/types';

export const STATUS_LABELS: Record<StatusPedido, string> = {
  em_producao: 'Em Produção',
  barco_pronto: 'Barco Pronto',
  aguardando_coleta: 'Aguardando Coleta',
  em_transito: 'Em Trânsito',
  entregue: 'Entregue',
  ocorrencia: 'Ocorrência',
  cancelado: 'Cancelado',
};

export const STATUS_BADGE_CLASSES: Record<StatusPedido, string> = {
  em_producao: 'bg-slate-100 text-slate-700 border-slate-200',
  barco_pronto: 'bg-sky-50 text-sky-800 border-sky-200',
  aguardando_coleta: 'bg-amber-50 text-amber-800 border-amber-200',
  em_transito: 'bg-blue-50 text-blue-800 border-blue-200',
  entregue: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  ocorrencia: 'bg-rose-50 text-rose-800 border-rose-200',
  cancelado: 'bg-zinc-100 text-zinc-500 border-zinc-200',
};

export function formatCurrency(value?: number | null): string {
  const numeric = typeof value === 'number' && !Number.isNaN(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numeric);
}

export function formatDateBR(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('T')[0].split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatMeasure(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function todayISO(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}
