import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatBRL } from '../utils/format';

export default function Carrinho() {
  const { carrinho, atualizar, remover } = useCart();

  if (!carrinho || carrinho.itens.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="text-slate-600">Seu carrinho esta vazio.</p>
        <Link to="/" className="mt-3 inline-block text-emerald-600 hover:underline">
          Ver catalogo
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Carrinho</h1>

      <div className="divide-y rounded-lg border bg-white">
        {carrinho.itens.map((item) => (
          <div key={item.produtoId} className="flex items-center gap-4 p-4">
            <div className="h-16 w-16 overflow-hidden rounded bg-slate-100">
              {item.imagemUrl && (
                <img src={item.imagemUrl} alt={item.nome} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium">{item.nome}</p>
              <p className="text-sm text-slate-500">{formatBRL(item.precoAtual)} cada</p>
            </div>
            <input
              type="number"
              min={1}
              max={item.estoqueDisponivel}
              value={item.quantidade}
              onChange={(e) => atualizar(item.produtoId, Math.max(1, Number(e.target.value)))}
              className="w-16 rounded border px-2 py-1"
            />
            <span className="w-24 text-right font-semibold">{formatBRL(item.subtotal)}</span>
            <button
              onClick={() => remover(item.produtoId)}
              className="text-sm text-red-500 hover:underline"
            >
              Remover
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg border bg-white p-4">
        <span className="text-lg">Total</span>
        <span className="text-2xl font-bold">{formatBRL(carrinho.total)}</span>
      </div>

      <Link
        to="/checkout"
        className="self-end rounded bg-emerald-600 px-6 py-3 text-white hover:bg-emerald-700"
      >
        Finalizar compra
      </Link>
    </div>
  );
}
