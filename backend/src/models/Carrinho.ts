import { HydratedDocument, model, Schema, Types } from 'mongoose';

/**
 * O Carrinho REFERENCIA produtos (guarda apenas o ObjectId + quantidade).
 * Motivo: o carrinho deve sempre refletir o PRECO ATUAL do produto. Como nada
 * do produto e copiado, qualquer alteracao de preco/estoque aparece na proxima
 * leitura (resolvida via populate). Contrapartida do Pedido, que congela o snapshot.
 */
export interface ICarrinhoItem {
  produto: Types.ObjectId;
  quantidade: number;
}

export interface ICarrinho {
  usuario: Types.ObjectId;
  itens: ICarrinhoItem[];
  createdAt: Date;
  updatedAt: Date;
}

export type CarrinhoDoc = HydratedDocument<ICarrinho>;

const carrinhoItemSchema = new Schema<ICarrinhoItem>(
  {
    produto: { type: Schema.Types.ObjectId, ref: 'Produto', required: true },
    quantidade: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false },
);

const carrinhoSchema = new Schema<ICarrinho>(
  {
    // 1 carrinho por usuario -> unique tambem serve de indice para o lookup por usuario.
    usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, unique: true },
    itens: { type: [carrinhoItemSchema], default: [] },
  },
  { timestamps: true },
);

export const Carrinho = model<ICarrinho>('Carrinho', carrinhoSchema);
