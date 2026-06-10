import { HydratedDocument, model, Schema } from 'mongoose';

/**
 * `atributos` e o coracao da modelagem flexivel: um subdocumento SEM schema fixo.
 * Cada categoria define suas proprias chaves, por exemplo:
 *   - roupa:      { cor: 'azul', tamanho: 'M', material: 'algodao' }
 *   - eletronico: { processador: 'i7', ram: '16GB', polegadas: 15 }
 * Usar Schema.Types.Mixed permite armazenar qualquer forma sem migracoes,
 * justamente o ponto forte do modelo de documentos do MongoDB.
 */
export interface IProduto {
  nome: string;
  descricao: string;
  preco: number;
  estoque: number;
  categoria: string;
  imagemUrl?: string;
  atributos: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export type ProdutoDoc = HydratedDocument<IProduto>;

const produtoSchema = new Schema<IProduto>(
  {
    nome: { type: String, required: true, trim: true },
    descricao: { type: String, default: '' },
    preco: { type: Number, required: true, min: 0 },
    estoque: { type: Number, required: true, min: 0, default: 0 },
    categoria: { type: String, required: true, trim: true, lowercase: true },
    imagemUrl: { type: String },
    // Mixed = subdocumento flexivel; { type: Object } com default {} preserva o objeto livre.
    atributos: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

/**
 * INDICE DE TEXTO (nome + descricao):
 * habilita a busca textual com $text/$search ("camiseta", "notebook"...),
 * com stemming e pesos. O peso maior no nome prioriza acertos no titulo.
 */
produtoSchema.index(
  { nome: 'text', descricao: 'text' },
  { weights: { nome: 5, descricao: 1 }, name: 'busca_textual' },
);

/**
 * INDICE COMPOSTO (categoria, preco):
 * a tela de catalogo filtra por categoria e ordena/filtra por faixa de preco.
 * Com o prefixo `categoria` o Mongo restringe os documentos e ja os entrega
 * ordenados por `preco`, evitando SORT em memoria e COLLSCAN nos filtros.
 */
produtoSchema.index({ categoria: 1, preco: 1 }, { name: 'categoria_preco' });

export const Produto = model<IProduto>('Produto', produtoSchema);
