import { useEffect, useState } from 'react';
import { pedidoApi } from '../api/endpoints';
import { Pedido } from '../api/types';
import { formatBRL } from '../utils/format';

export default function MeusPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    pedidoApi
      .meus()
      .then(setPedidos)
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) return <p className="text-slate-500">Carregando...</p>;
  if (pedidos.length === 0) return <p className="text-slate-500">Voce ainda nao fez pedidos.</p>;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Meus pedidos</h1>
      {pedidos.map((p) => (
        <div key={p._id} className="rounded-lg border bg-white p-4">
          <div className="mb-2 flex justify-between text-sm text-slate-500">
            <span>#{p._id}</span>
            <span>{new Date(p.createdAt).toLocaleString('pt-BR')}</span>
          </div>
          <ul className="divide-y text-sm">
            {p.itens.map((i) => (
              <li key={i.produtoId} className="flex justify-between py-1">
                <span>
                  {i.quantidade}x {i.nome} <span className="text-slate-400">({formatBRL(i.preco)})</span>
                </span>
                <span>{formatBRL(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t pt-2 font-semibold">
            <span className="rounded bg-emerald-100 px-2 text-xs uppercase text-emerald-700">
              {p.status}
            </span>
            <span>{formatBRL(p.total)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
