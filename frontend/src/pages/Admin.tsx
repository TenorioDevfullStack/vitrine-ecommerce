import { FormEvent, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../api/client';
import {
  analyticsApi,
  MaisVendidosCategoria,
  produtoApi,
  TicketMes,
} from '../api/endpoints';
import { Produto } from '../api/types';
import { formatBRL } from '../utils/format';

const FORM_VAZIO = {
  nome: '',
  descricao: '',
  preco: 0,
  estoque: 0,
  categoria: '',
  imagemUrl: '',
  atributosJson: '{\n  "cor": "azul"\n}',
};

export default function Admin() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [form, setForm] = useState({ ...FORM_VAZIO });
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [erro, setErro] = useState('');
  const [maisVendidos, setMaisVendidos] = useState<MaisVendidosCategoria[]>([]);
  const [ticket, setTicket] = useState<TicketMes[]>([]);

  async function carregar() {
    const { itens } = await produtoApi.listar({ page: 1 });
    setProdutos(itens);
  }

  useEffect(() => {
    void carregar();
    analyticsApi.maisVendidos().then(setMaisVendidos).catch(() => undefined);
    analyticsApi.ticketMedio().then(setTicket).catch(() => undefined);
  }, []);

  function editar(p: Produto) {
    setEditandoId(p._id);
    setForm({
      nome: p.nome,
      descricao: p.descricao,
      preco: p.preco,
      estoque: p.estoque,
      categoria: p.categoria,
      imagemUrl: p.imagemUrl ?? '',
      atributosJson: JSON.stringify(p.atributos ?? {}, null, 2),
    });
  }

  function resetar() {
    setEditandoId(null);
    setForm({ ...FORM_VAZIO });
    setErro('');
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    let atributos: Record<string, unknown>;
    try {
      atributos = JSON.parse(form.atributosJson || '{}');
    } catch {
      setErro('Atributos: JSON invalido');
      return;
    }

    const payload: Partial<Produto> = {
      nome: form.nome,
      descricao: form.descricao,
      preco: Number(form.preco),
      estoque: Number(form.estoque),
      categoria: form.categoria,
      imagemUrl: form.imagemUrl || undefined,
      atributos,
    };

    try {
      if (editandoId) await produtoApi.atualizar(editandoId, payload);
      else await produtoApi.criar(payload);
      resetar();
      await carregar();
    } catch (err) {
      setErro(getApiErrorMessage(err, 'Falha ao salvar produto'));
    }
  }

  async function excluir(id: string) {
    if (!confirm('Remover este produto?')) return;
    await produtoApi.remover(id);
    await carregar();
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">Painel admin</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Formulario de produto */}
        <form onSubmit={salvar} className="flex flex-col gap-3 rounded-lg border bg-white p-4">
          <h2 className="font-semibold">{editandoId ? 'Editar produto' : 'Novo produto'}</h2>
          {erro && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{erro}</p>}

          <input
            placeholder="Nome" required value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className="rounded border px-3 py-2"
          />
          <textarea
            placeholder="Descricao" value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            className="rounded border px-3 py-2"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number" step="0.01" placeholder="Preco" required value={form.preco}
              onChange={(e) => setForm({ ...form, preco: Number(e.target.value) })}
              className="rounded border px-3 py-2"
            />
            <input
              type="number" placeholder="Estoque" required value={form.estoque}
              onChange={(e) => setForm({ ...form, estoque: Number(e.target.value) })}
              className="rounded border px-3 py-2"
            />
            <input
              placeholder="Categoria" required value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="rounded border px-3 py-2"
            />
          </div>
          <input
            placeholder="URL da imagem" value={form.imagemUrl}
            onChange={(e) => setForm({ ...form, imagemUrl: e.target.value })}
            className="rounded border px-3 py-2"
          />
          <label className="text-sm text-slate-600">
            Atributos (JSON livre &mdash; variam por categoria)
            <textarea
              value={form.atributosJson}
              onChange={(e) => setForm({ ...form, atributosJson: e.target.value })}
              rows={5}
              className="mt-1 w-full rounded border px-3 py-2 font-mono text-xs"
            />
          </label>
          <div className="flex gap-2">
            <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
              {editandoId ? 'Atualizar' : 'Criar'}
            </button>
            {editandoId && (
              <button type="button" onClick={resetar} className="rounded bg-slate-100 px-4 py-2">
                Cancelar
              </button>
            )}
          </div>
        </form>

        {/* Analytics (aggregations) */}
        <div className="flex flex-col gap-4">
          <div className="rounded-lg border bg-white p-4">
            <h2 className="mb-2 font-semibold">Mais vendidos por categoria</h2>
            {maisVendidos.length === 0 && <p className="text-sm text-slate-400">Sem vendas ainda.</p>}
            {maisVendidos.map((c) => (
              <div key={c.categoria} className="mb-2">
                <p className="text-xs uppercase text-emerald-600">{c.categoria}</p>
                <ul className="text-sm">
                  {c.produtos.map((p) => (
                    <li key={p.produtoId} className="flex justify-between">
                      <span>{p.nome}</span>
                      <span className="text-slate-500">
                        {p.totalVendido} un &middot; {formatBRL(p.receita)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-lg border bg-white p-4">
            <h2 className="mb-2 font-semibold">Ticket medio por mes</h2>
            {ticket.length === 0 && <p className="text-sm text-slate-400">Sem dados.</p>}
            <ul className="text-sm">
              {ticket.map((t) => (
                <li key={`${t.ano}-${t.mes}`} className="flex justify-between">
                  <span>
                    {String(t.mes).padStart(2, '0')}/{t.ano} ({t.pedidos} pedidos)
                  </span>
                  <span className="text-slate-500">{formatBRL(t.ticketMedio)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Lista de produtos */}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Nome</th>
              <th className="p-3">Categoria</th>
              <th className="p-3">Preco</th>
              <th className="p-3">Estoque</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {produtos.map((p) => (
              <tr key={p._id}>
                <td className="p-3">{p.nome}</td>
                <td className="p-3">{p.categoria}</td>
                <td className="p-3">{formatBRL(p.preco)}</td>
                <td className="p-3">{p.estoque}</td>
                <td className="p-3 text-right">
                  <button onClick={() => editar(p)} className="mr-3 text-emerald-600 hover:underline">
                    Editar
                  </button>
                  <button onClick={() => excluir(p._id)} className="text-red-500 hover:underline">
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
