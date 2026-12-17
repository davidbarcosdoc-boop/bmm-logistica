import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { canEditLogistica } from '@/lib/nav';
import { UFS_BRASIL } from '@/lib/seed';
import { useStore } from '@/lib/store';
import type { Transportadora } from '@/types';

const FORM_VAZIO = {
  id: '',
  nome: '',
  cnpj: '',
  contato: '',
  cidade: '',
  uf: 'SP',
  observacoes: '',
};

export const TransportadorasPage: React.FC = () => {
  const { transportadoras, perfil, salvarTransportadora, excluirTransportadora } = useStore();
  const [formAberto, setFormAberto] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);

  const podeEditar = canEditLogistica(perfil);

  const iniciarNovo = () => {
    setForm(FORM_VAZIO);
    setFormAberto(true);
  };

  const iniciarEdicao = (item: Transportadora) => {
    setForm({
      id: item.id,
      nome: item.nome,
      cnpj: item.cnpj,
      contato: item.contato,
      cidade: item.cidade,
      uf: item.uf,
      observacoes: item.observacoes || '',
    });
    setFormAberto(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return;
    salvarTransportadora({
      id: form.id || undefined,
      nome: form.nome.trim(),
      cnpj: form.cnpj.trim(),
      contato: form.contato.trim(),
      cidade: form.cidade.trim(),
      uf: form.uf,
      observacoes: form.observacoes.trim() || undefined,
    });
    setForm(FORM_VAZIO);
    setFormAberto(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Transportadoras</h1>
          <p className="text-sm text-slate-600">
            Cadastro de transportadoras parceiras usadas nas sugestões de frete.
          </p>
        </div>
        {podeEditar && (
          <button
            type="button"
            onClick={iniciarNovo}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800"
          >
            <Plus className="h-4 w-4" />
            Nova Transportadora
          </button>
        )}
      </div>

      {formAberto && podeEditar && (
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            {form.id ? 'Editar Transportadora' : 'Cadastrar Transportadora'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Nome *</label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">CNPJ</label>
              <input
                type="text"
                value={form.cnpj}
                onChange={(e) => setForm((f) => ({ ...f, cnpj: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Contato</label>
              <input
                type="text"
                value={form.contato}
                onChange={(e) => setForm((f) => ({ ...f, contato: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Cidade</label>
              <input
                type="text"
                value={form.cidade}
                onChange={(e) => setForm((f) => ({ ...f, cidade: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">UF</label>
              <select
                value={form.uf}
                onChange={(e) => setForm((f) => ({ ...f, uf: e.target.value }))}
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
              <label className="mb-1 block text-xs font-medium text-slate-700">Observações</label>
              <input
                type="text"
                value={form.observacoes}
                onChange={(e) => setForm((f) => ({ ...f, observacoes: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormAberto(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
            >
              Salvar
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transportadora
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                CNPJ
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Contato
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Cidade / UF
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {transportadoras.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Nenhuma transportadora cadastrada.
                </td>
              </tr>
            ) : (
              transportadoras.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-3 py-3 text-center font-medium text-slate-900">
                    {item.nome}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                    {item.cnpj || '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                    {item.contato || '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                    {[item.cidade, item.uf].filter(Boolean).join(' / ') || '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-center">
                    {podeEditar ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => iniciarEdicao(item)}
                          title="Editar"
                          aria-label={`Editar ${item.nome}`}
                          className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Excluir transportadora ${item.nome}?`)) {
                              excluirTransportadora(item.id);
                            }
                          }}
                          title="Excluir"
                          aria-label={`Excluir ${item.nome}`}
                          className="rounded p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
