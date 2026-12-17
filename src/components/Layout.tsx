import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Anchor,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Lock,
  Menu,
  PackageCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { canAccessRoute, NAV_ITEMS, PERFIL_LABELS } from '@/lib/nav';
import { useStore } from '@/lib/store';
import type { PerfilUsuario } from '@/types';

const ROUTE_ICONS: Record<string, React.ReactNode> = {
  '/dashboard': <LayoutDashboard className="h-4 w-4" />,
  '/pedidos': <ClipboardList className="h-4 w-4" />,
  '/coletas': <PackageCheck className="h-4 w-4" />,
  '/transportes': <Truck className="h-4 w-4" />,
  '/transportadoras': <Building2 className="h-4 w-4" />,
  '/motoristas': <Users className="h-4 w-4" />,
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { perfil, setPerfil } = useStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoErro, setLogoErro] = useState(false);

  const autorizado = canAccessRoute(perfil, location.pathname);

  const renderBrand = () => (
    <div className="flex items-center gap-2.5">
      {!logoErro ? (
        <img
          src="/logo-mogi-mirim.png"
          alt="Barcos Mogi Mirim"
          className="h-8 w-auto object-contain"
          onError={() => setLogoErro(true)}
        />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-700 text-white">
          <Anchor className="h-4 w-4" />
        </div>
      )}
      <div className="leading-tight">
        <div className="text-sm font-semibold text-slate-900">BMM Logística</div>
        <div className="text-[11px] text-slate-500">Barcos Mogi Mirim</div>
      </div>
    </div>
  );

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Navegação principal" className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const permitido = item.perfisPermitidos.includes(perfil);
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <span className="flex items-center gap-2.5">
              {ROUTE_ICONS[item.to]}
              <span>{item.label}</span>
            </span>
            {!permitido && (
              <Lock
                className="h-3.5 w-3.5 text-slate-400"
                aria-label="Rota restrita para este perfil"
              />
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const renderPerfilSelector = () => (
    <div className="border-t border-slate-200 p-3">
      <label
        htmlFor="perfil-simulado"
        className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500"
      >
        Perfil ativo
      </label>
      <select
        id="perfil-simulado"
        value={perfil}
        onChange={(e) => setPerfil(e.target.value as PerfilUsuario)}
        className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-600 focus:outline-none"
      >
        {(Object.keys(PERFIL_LABELS) as PerfilUsuario[]).map((key) => (
          <option key={key} value={key}>
            {PERFIL_LABELS[key]}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-4">
          {renderBrand()}
        </div>
        {renderNavLinks()}
        {renderPerfilSelector()}
      </aside>

      {/* Topbar Mobile */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        {renderBrand()}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menu"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex w-64 max-w-[80vw] flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              {renderBrand()}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fechar menu"
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false))}
            {renderPerfilSelector()}
          </aside>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 p-4 sm:p-6">
        <div className="mx-auto max-w-7xl">
          {autorizado ? (
            children
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
              <Lock className="mx-auto mb-3 h-8 w-8 text-slate-400" />
              <h1 className="text-base font-semibold text-slate-900">
                Acesso restrito para o perfil {PERFIL_LABELS[perfil]}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Altere o perfil ativo no menu lateral ou acesse uma tela liberada para esta função.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
