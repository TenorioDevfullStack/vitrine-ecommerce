import { FilterQuery } from 'mongoose';
import { IProduto } from '../models/Produto';

export interface ProdutoQuery {
  categoria?: string;
  precoMin?: string;
  precoMax?: string;
  q?: string;
  [key: string]: unknown; // permite chaves dinamicas atributos.<chave>
}

export interface BuildFilterResult {
  filter: FilterQuery<IProduto>;
  /** true quando ha busca textual ($text), util para ordenar por relevancia. */
  hasTextSearch: boolean;
}

/**
 * Monta dinamicamente o filtro do MongoDB a partir dos query params.
 * Suporta:
 *   - categoria        -> igualdade exata (usa o indice composto categoria_preco)
 *   - precoMin/precoMax -> faixa de preco com $gte/$lte
 *   - q                -> busca textual com $text (usa o indice de texto)
 *   - atributos.<chave> -> filtro em subdocumento flexivel (ex.: atributos.cor=azul)
 */
export function buildProductFilter(query: ProdutoQuery): BuildFilterResult {
  const filter: FilterQuery<IProduto> = {};

  if (query.categoria) {
    filter.categoria = String(query.categoria).toLowerCase();
  }

  const precoMin = query.precoMin !== undefined ? Number(query.precoMin) : undefined;
  const precoMax = query.precoMax !== undefined ? Number(query.precoMax) : undefined;
  if (!Number.isNaN(precoMin as number) && precoMin !== undefined) {
    filter.preco = { ...(filter.preco as object), $gte: precoMin };
  }
  if (!Number.isNaN(precoMax as number) && precoMax !== undefined) {
    filter.preco = { ...(filter.preco as object), $lte: precoMax };
  }

  let hasTextSearch = false;
  if (query.q && String(query.q).trim() !== '') {
    filter.$text = { $search: String(query.q) };
    hasTextSearch = true;
  }

  // Filtros por atributos flexiveis: qualquer chave "atributos.algo".
  for (const [key, value] of Object.entries(query)) {
    if (key.startsWith('atributos.') && value !== undefined && value !== '') {
      // tenta coercao numerica/booleana para casar com valores nao-string
      filter[key] = coerce(String(value)) as never;
    }
  }

  return { filter, hasTextSearch };
}

function coerce(value: string): string | number | boolean {
  if (value === 'true') return true;
  if (value === 'false') return false;
  const n = Number(value);
  return value !== '' && !Number.isNaN(n) ? n : value;
}
