import { HydratedDocument, model, Schema, Types } from 'mongoose';

/**
 * O Pedido EMBUTE um snapshot dos itens (nome + preco no momento da compra).
 * Motivo: o historico de compra precisa ser imutavel. Se o preco do produto
 * mudar amanha, ou o produto for excluido, o pedido antigo deve continuar
 * mostrando exatamente o que o cliente pagou. Por isso copiamos os dados em
 * vez de referenciar. Guardamos `produtoId` apenas como rastro/relatorio
 * (usado no $lookup das agregacoes), nunca para recalcular o valor.
 */
export interface IPedidoItem {
  produtoId: Types.ObjectId;
  nome: string;
  preco: number;
  quantidade: number;
  subtotal: number;
}

export type PedidoStatus = 'pago' | 'cancelado';

export interface IPedido {
  usuario: Types.ObjectId;
  itens: IPedidoItem[];
  total: number;
  status: PedidoStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type PedidoDoc = HydratedDocument<IPedido>;

const pedidoItemSchema = new Schema<IPedidoItem>(
  {
    produtoId: { type: Schema.Types.ObjectId, ref: 'Produto', required: true },
    nome: { type: String, required: true },
    preco: { type: Number, required: true, min: 0 },
    quantidade: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const pedidoSchema = new Schema<IPedido>(
  {
    usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    itens: { type: [pedidoItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pago', 'cancelado'], default: 'pago' },
  },
  { timestamps: true },
);

export const Pedido = model<IPedido>('Pedido', pedidoSchema);
