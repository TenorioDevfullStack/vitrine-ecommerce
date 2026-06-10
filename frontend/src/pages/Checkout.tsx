import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { Pedido } from '../api/types';
import { useCart } from '../context/CartContext';
import { formatBRL } from '../utils/format';

export default function Checkout() {
  const { carrinho, checkout } = useCart();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [erro, setErro] = useState('');
  const [processando, setProcessando] = useState(false);

  async function finalizar() {
    setErro('');
    setProcessando(true);
    try {
      setPedido(await checkout());
    } catch (err) {
      setErro(getApiErrorMessage(err, 'Falha no checkout'));
    } finally {
      setProcessando(false);
    }
  }

  // Tela de sucesso com o snapshot do pedido.
  if (pedido) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border bg-white p-6 text-center">
        <h1 className="text-2xl font-bold text-emerald-600">Pedido confirmado!</h1>
        <p className="mt-1 text-sm text-slate-500">Pedido #{pedido._id}</p>
        <ul className="mt-4 divide-y text-left text-sm">
          {pedido.itens.map((i) => (
            <li key={i.produtoId} className="flex justify-between py-2">
              <span>
                {i.quantidade}x {i.nome}
                <span className="ml-2 text-slate-400">({formatBRL(i.preco)} congelado)</span>
              </span>
              <span>{formatBRL(i.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t pt-3 font-bold">
          <span>Total pago</span>
          <span>{formatBRL(pedido.total)}</span>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/pedidos" className="rounded bg-slate-100 px-4 py-2 hover:bg-slate-200">
            Meus pedidos
          </Link>
          <Link to="/" className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
            Continuar comprando
          </Link>
        </div>
      </div>
    );
  }

  if (!carrinho || carrinho.itens.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-slate-600">
        Carrinho vazio.{' '}
        <button onClick={() => navigate('/')} className="text-emerald-600 hover:underline">
          Voltar ao catalogo
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Revisar pedido</h1>
      {erro && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{erro}</p>}

      <div className="divide-y rounded-lg border bg-white">
        {carrinho.itens.map((i) => (
          <div key={i.produtoId} className="flex justify-between p-3 text-sm">
            <span>
              {i.quantidade}x {i.nome}
            </span>
            <span>{formatBRL(i.subtotal)}</span>
          </div>
        ))}
        <div className="flex justify-between p-3 font-bold">
          <span>Total</span>
          <span>{formatBRL(carrinho.total)}</span>
        </div>
      </div>

      <button
        onClick={finalizar}
        disabled={processando}
        className="rounded bg-emerald-600 py-3 text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {processando ? 'Processando...' : 'Confirmar e pagar'}
      </button>
      <p className="text-center text-xs text-slate-400">
        O checkout decrementa o estoque e cria o pedido de forma atomica (transacao).
      </p>
    </div>
  );
}
