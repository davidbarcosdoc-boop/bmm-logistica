import type { PerfilUsuario } from '@/types';

export interface NavItem {
  label: string;
  to: string;
  perfisPermitidos: PerfilUsuario[];
}

export const PERFIL_LABELS: Record<PerfilUsuario, string> = {
  admin: 'Administrador',
  comercial: 'Comercial',
  producao: 'Produção / Estoque',
  logistica: 'Logística',
};

/**
 * Navegação principal unificada entre os perfis, na ordem oficial da especificação.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    perfisPermitidos: ['admin', 'comercial', 'producao', 'logistica'],
  },
  {
    label: 'Pedidos',
    to: '/pedidos',
    perfisPermitidos: ['admin', 'comercial', 'producao', 'logistica'],
  },
  {
    label: 'Barcos Prontos',
    to: '/coletas',
    perfisPermitidos: ['admin', 'producao', 'logistica'],
  },
  {
    label: 'Fretes Fechados',
    to: '/transportes',
    perfisPermitidos: ['admin', 'comercial', 'logistica'],
  },
  {
    label: 'Transportadoras',
    to: '/transportadoras',
    perfisPermitidos: ['admin', 'logistica'],
  },
  {
    label: 'Motoristas Parceiros',
    to: '/motoristas',
    perfisPermitidos: ['admin', 'logistica'],
  },
];

export function canAccessRoute(perfil: PerfilUsuario, pathname: string): boolean {
  if (perfil === 'admin') return true;
  if (pathname === '/' || pathname === '/dashboard') return true;
  if (pathname === '/pedidos/novo') {
    return perfil === 'comercial';
  }
  if (pathname === '/estoque') {
    return perfil === 'producao' || perfil === 'logistica';
  }

  const match = NAV_ITEMS.find((item) => pathname.startsWith(item.to));
  if (!match) return true;
  return match.perfisPermitidos.includes(perfil);
}

export function canEditPedidos(perfil: PerfilUsuario): boolean {
  return perfil === 'admin' || perfil === 'comercial';
}

export function canEditProducao(perfil: PerfilUsuario): boolean {
  return perfil === 'admin' || perfil === 'producao' || perfil === 'logistica';
}

export function canEditLogistica(perfil: PerfilUsuario): boolean {
  return perfil === 'admin' || perfil === 'logistica';
}
