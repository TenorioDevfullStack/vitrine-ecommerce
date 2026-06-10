import { ProdutoFiltros } from '../api/types';

interface Props {
  categorias: string[];
  filtros: ProdutoFiltros;
  onChange: (f: ProdutoFiltros) => void;
}

/**
 * Barra de filtros dinamicos: busca textual, categoria, faixa de preco e ordenacao.
 * Cada mudanca dispara nova consulta com `page` reiniciada.
 */
export default function Filtros({ categorias, filtros, onChange }: Props) {
  function set<K extends keyof ProdutoFiltros>(chave: K, valor: ProdutoFiltros[K]) {
    onChange({ ...filtros, [chave]: valor, page: 1 });
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border bg-white p-4">
      <label className="flex flex-col text-sm">
        <span className="mb-1 text-slate-600">Buscar</span>
        <input
          value={filtros.q ?? ''}
          onChange={(e) => set('q', e.target.value || undefined)}
          placeholder="nome ou descricao"
          className="rounded border px-2 py-1"
        />
      </label>

      <label className="flex flex-col text-sm">
        <span className="mb-1 text-slate-600">Categoria</span>
        <select
          value={filtros.categoria ?? ''}
          onChange={(e) => set('categoria', e.target.value || undefined)}
          className="rounded border px-2 py-1"
        >
          <option value="">Todas</option>
          {categorias.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col text-sm">
        <span className="mb-1 text-slate-600">Preco min</span>
        <input
          type="number"
          value={filtros.precoMin ?? ''}
          onChange={(e) => set('precoMin', e.target.value ? Number(e.target.value) : undefined)}
          className="w-24 rounded border px-2 py-1"
        />
      </label>

      <label className="flex flex-col text-sm">
        <span className="mb-1 text-slate-600">Preco max</span>
        <input
          type="number"
          value={filtros.precoMax ?? ''}
          onChange={(e) => set('precoMax', e.target.value ? Number(e.target.value) : undefined)}
          className="w-24 rounded border px-2 py-1"
        />
      </label>

      <label className="flex flex-col text-sm">
        <span className="mb-1 text-slate-600">Ordenar</span>
        <select
          value={filtros.sort ?? ''}
          onChange={(e) => set('sort', (e.target.value || undefined) as ProdutoFiltros['sort'])}
          className="rounded border px-2 py-1"
        >
          <option value="">Mais recentes</option>
          <option value="preco_asc">Menor preco</option>
          <option value="preco_desc">Maior preco</option>
        </select>
      </label>
    </div>
  );
}
