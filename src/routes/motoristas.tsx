import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { canEditLogistica } from '@/lib/nav';
import { useStore } from '@/lib/store';
import type { MotoristaParceiro } from '@/types';

const FORM_VAZIO = {
  id: '',
  nome: '',
  transportadoraId: '',
  contato: '',
  veiculo: '',
  placa: '',
  antt: '',
};

export const MotoristasPage: React.FC = () => {
  const { motoristas, transportadoras, perfil, salvarMotorista, excluirMotorista } = useStore();
  const [formAberto, setFormAberto] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);

  const podeEditar = canEditLogistica(perfil);

  const iniciarNovo = () => {
    setForm(FORM_VAZIO);
    setFormAberto(true);
  };

  const iniciarEdicao = (item: MotoristaParceiro) => {
    setForm({
      id: item.id,
      nome: item.nome,
      transportadoraId: item.transportadoraId || '',
      contato: item.contato,
      veiculo: item.veiculo,
      placa: item.placa,
      antt: item.antt,
    });
    setFormAberto(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return;
    const transp = transportadoras.find((t) => t.id === form.transportadoraId);
    salvarMotorista({
      id: form.id || undefined,
      nome: form.nome.trim(),
      transportadoraId: transp?.id,
      transportadoraNome: transp?.nome,
      contato: form.contato.trim(),
      veiculo: form.veiculo.trim(),
      placa: form.placa.trim().toUpperCase(),
      antt: form.antt.trim(),
    });
    setForm(FORM_VAZIO);
    setFormAberto(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Motoristas Parceiros</h1>
          <p className="text-sm text-slate-600">
            Cadastro de motoristas, veículos e documentação para preenchimento nos pedidos.
          </p>
        </div>
        {podeEditar && (
          <button
            type="button"
            onClick={iniciarNovo}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800"
          >
            <Plus className="h-4 w-4" />
            Novo Motorista
          </button>
        )}
      </div>

      {formAberto && podeEditar && (
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            {form.id ? 'Editar Motorista' : 'Cadastrar Motorista'}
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
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Transportadora vinculada
              </label>
              <select
                value={form.transportadoraId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, transportadoraId: e.target.value }))
                }
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              >
                <option value="">Autônomo / Sem vínculo</option>
                {transportadoras.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
              </select>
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
              <label className="mb-1 block text-xs font-medium text-slate-700">Veículo</label>
              <input
                type="text"
                value={form.veiculo}
                onChange={(e) => setForm((f) => ({ ...f, veiculo: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Placa</label>
              <input
                type="text"
                value={form.placa}
                onChange={(e) => setForm((f) => ({ ...f, placa: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">ANTT</label>
              <input
                type="text"
                value={form.antt}
                onChange={(e) => setForm((f) => ({ ...f, antt: e.target.value }))}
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
                Motorista
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Transportadora
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Contato
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Veículo
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Placa
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                ANTT
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {motoristas.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Nenhum motorista cadastrado.
                </td>
              </tr>
            ) : (
              motoristas.map((item) => {
                const transpNome =
                  transportadoras.find((t) => t.id === item.transportadoraId)?.nome ||
                  item.transportadoraNome ||
                  'Autônomo';

                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 text-center font-medium text-slate-900">
                      {item.nome}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-700">{transpNome}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {item.contato || '—'}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-700">
                      {item.veiculo || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {item.placa || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700">
                      {item.antt || '—'}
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
                              if (window.confirm(`Excluir motorista ${item.nome}?`)) {
                                excluirMotorista(item.id);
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
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
