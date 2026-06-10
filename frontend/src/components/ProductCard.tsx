import { Link } from 'react-router-dom';
import { Produto } from '../api/types';
import { formatBRL } from '../utils/format';

export default function ProductCard({ produto }: { produto: Produto }) {
  return (
    <Link
      to={`/produto/${produto._id}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-white transition hover:shadow-md"
    >
      <div className="aspect-square overflow-hidden bg-slate-100">
        {produto.imagemUrl && (
          <img
            src={produto.imagemUrl}
            alt={produto.nome}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-xs uppercase tracking-wide text-emerald-600">{produto.categoria}</span>
        <h3 className="font-medium text-slate-800">{produto.nome}</h3>
        <span className="mt-auto text-lg font-semibold text-slate-900">{formatBRL(produto.preco)}</span>
        {produto.estoque === 0 && <span className="text-xs text-red-500">Sem estoque</span>}
      </div>
    </Link>
  );
}
