import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { produtoApi } from '../api/endpoints';
import { Produto as TProduto } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatBRL } from '../utils/format';

export default function Produto() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { adicionar } = useCart();
  const [produto, setProduto] = useState<TProduto | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (id) produtoApi.obter(id).then(setProduto).catch(() => setProduto(null));
  }, [id]);

  if (!produto) return <p className="text-slate-500">Carregando...</p>;

  async function comprar() {
    if (!usuario) return navigate('/login');
    try {
      await adicionar(produto!._id, 1);
      setMsg('Adicionado ao carrinho!');
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="aspect-square overflow-hidden rounded-lg border bg-slate-100">
        {produto.imagemUrl && (
          <img src={produto.imagemUrl} alt={produto.nome} className="h-full w-full object-cover" />
        )}
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm uppercase tracking-wide text-emerald-600">{produto.categoria}</span>
        <h1 className="text-3xl font-bold">{produto.nome}</h1>
        <p className="text-slate-600">{produto.descricao}</p>
        <span className="text-3xl font-semibold">{formatBRL(produto.preco)}</span>

        {/* Atributos flexiveis: renderizados dinamicamente, variam por categoria */}
        {Object.keys(produto.atributos ?? {}).length > 0 && (
          <div className="rounded-lg border bg-white p-4">
            <h2 className="mb-2 font-medium">Especificacoes</h2>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(produto.atributos).map(([chave, valor]) => (
                <div key={chave} className="flex justify-between border-b py-1">
                  <dt className="capitalize text-slate-500">{chave}</dt>
                  <dd className="font-medium text-slate-800">{String(valor)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <p className={produto.estoque > 0 ? 'text-sm text-slate-500' : 'text-sm text-red-500'}>
          {produto.estoque > 0 ? `${produto.estoque} em estoque` : 'Sem estoque'}
        </p>

        <button
          onClick={comprar}
          disabled={produto.estoque === 0}
          className="rounded bg-emerald-600 px-6 py-3 text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          Adicionar ao carrinho
        </button>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      </div>
    </div>
  );
}
