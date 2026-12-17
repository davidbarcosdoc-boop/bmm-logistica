import React from 'react';
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from '@/lib/format';
import type { StatusPedido } from '@/types';

export const StatusBadge: React.FC<{ status: StatusPedido }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[status]}`}
  >
    {STATUS_LABELS[status]}
  </span>
);
