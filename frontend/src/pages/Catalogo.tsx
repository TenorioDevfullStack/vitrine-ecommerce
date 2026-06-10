import { useEffect, useState } from 'react';
import { produtoApi } from '../api/endpoints';
import { ListaProdutos, ProdutoFiltros } from '../api/types';
import Filtros from '../components/Filtros';
import ProductCard from '../components/ProductCard';

export default function Catalogo() {
  const [filtros, setFiltros] = useState<ProdutoFiltros>({ page: 1 });
  const [categorias, setCategorias] = useState<string[]>([]);
  const [dados, setDados] = useState<ListaProdutos | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    produtoApi.categorias().then(setCategorias).catch(() => undefined);
  }, []);

  useEffect(() => {
    setCarregando(true);
    produtoApi
      .listar(filtros)
      .then(setDados)
      .finally(() => setCarregando(false));
  }, [filtros]);

  const paginacao = dados?.paginacao;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Catalogo</h1>
      <Filtros categorias={categorias} filtros={filtros} onChange={setFiltros} />

      {carregando && <p className="text-slate-500">Carregando produtos...</p>}

      {dados && dados.itens.length === 0 && !carregando && (
        <p className="text-slate-500">Nenhum produto encontrado para os filtros.</p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {dados?.itens.map((p) => (
          <ProductCard key={p._id} produto={p} />
        ))}
      </div>

      {paginacao && paginacao.totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            disabled={paginacao.page <= 1}
            onClick={() => setFiltros((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
            className="rounded border px-3 py-1 disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="text-sm text-slate-600">
            Pagina {paginacao.page} de {paginacao.totalPaginas}
          </span>
          <button
            disabled={paginacao.page >= paginacao.totalPaginas}
            onClick={() => setFiltros((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
            className="rounded border px-3 py-1 disabled:opacity-50"
          >
            Proxima
          </button>
        </div>
      )}
    </div>
  );
}
