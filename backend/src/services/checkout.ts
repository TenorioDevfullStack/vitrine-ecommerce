import mongoose from 'mongoose';
import { AppError } from '../middleware/errorHandler';
import { Carrinho } from '../models/Carrinho';
import { IPedidoItem, Pedido, PedidoDoc } from '../models/Pedido';
import { IProduto, Produto } from '../models/Produto';

/**
 * Finaliza um pedido de forma ATOMICA usando uma transacao multi-documento.
 *
 * Por que transacao? O checkout toca varios documentos/colecoes ao mesmo tempo:
 *   1. valida e DECREMENTA o estoque de cada produto;
 *   2. CRIA o pedido com o snapshot dos itens (preco congelado);
 *   3. ESVAZIA o carrinho.
 * Se qualquer passo falhar (ex.: estoque insuficiente no meio do caminho), a
 * transacao faz ROLLBACK e nada e persistido — o estoque nao fica decrementado
 * "pela metade" e nenhum pedido inconsistente e criado.
 *
 * Requer um replica set (o Atlas ja fornece). Em ambiente local, suba o Mongo
 * como replica set para habilitar transacoes.
 */
export async function finalizarPedido(usuarioId: string): Promise<PedidoDoc> {
  const session = await mongoose.startSession();
  try {
    let pedidoCriado: PedidoDoc | null = null;

    await session.withTransaction(async () => {
      const carrinho = await Carrinho.findOne({ usuario: usuarioId }).session(session);
      if (!carrinho || carrinho.itens.length === 0) {
        throw new AppError('Carrinho vazio', 400);
      }

      const itensSnapshot: IPedidoItem[] = [];
      let total = 0;

      for (const item of carrinho.itens) {
        // Le o produto DENTRO da sessao para enxergar o estado transacional.
        const produto = await Produto.findById(item.produto).session(session).lean<IProduto & { _id: mongoose.Types.ObjectId }>();
        if (!produto) {
          throw new AppError(`Produto ${item.produto} nao existe mais`, 404);
        }

        // Decremento atomico COM GUARDA: so atualiza se houver estoque suficiente.
        // Se outro checkout concorrente zerou o estoque, matchedCount sera 0 e abortamos.
        const resultado = await Produto.updateOne(
          { _id: produto._id, estoque: { $gte: item.quantidade } },
          { $inc: { estoque: -item.quantidade } },
          { session },
        );
        if (resultado.matchedCount === 0) {
          throw new AppError(
            `Estoque insuficiente para "${produto.nome}" (disponivel: ${produto.estoque}, pedido: ${item.quantidade})`,
            409,
          );
        }

        // SNAPSHOT: copia nome e preco ATUAIS para o pedido (historico imutavel).
        const subtotal = Number((produto.preco * item.quantidade).toFixed(2));
        total += subtotal;
        itensSnapshot.push({
          produtoId: produto._id,
          nome: produto.nome,
          preco: produto.preco,
          quantidade: item.quantidade,
          subtotal,
        });
      }

      const [pedido] = await Pedido.create(
        [
          {
            usuario: usuarioId,
            itens: itensSnapshot,
            total: Number(total.toFixed(2)),
            status: 'pago',
          },
        ],
        { session },
      );

      // Esvazia o carrinho dentro da mesma transacao.
      carrinho.itens = [];
      await carrinho.save({ session });

      pedidoCriado = pedido;
    });

    return pedidoCriado!;
  } finally {
    await session.endSession();
  }
}
