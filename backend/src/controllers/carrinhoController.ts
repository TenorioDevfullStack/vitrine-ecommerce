import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { Carrinho, CarrinhoDoc } from '../models/Carrinho';
import { IProduto } from '../models/Produto';

export const addItemSchema = z.object({
  produtoId: z.string().refine((v) => Types.ObjectId.isValid(v), 'produtoId invalido'),
  quantidade: z.number().int().positive().default(1),
});

export const updateItemSchema = z.object({
  quantidade: z.number().int().positive(),
});

async function getOrCreateCarrinho(usuarioId: string): Promise<CarrinhoDoc> {
  const existente = await Carrinho.findOne({ usuario: usuarioId });
  return existente ?? (await Carrinho.create({ usuario: usuarioId, itens: [] }));
}

/**
 * Serializa o carrinho RECALCULANDO o preco a partir do produto referenciado
 * (populate). Aqui esta a essencia do "referencing": o valor mostrado e sempre
 * o preco atual, nunca um snapshot.
 */
async function serializeCarrinho(carrinho: CarrinhoDoc) {
  await carrinho.populate<{ itens: { produto: IProduto & { _id: Types.ObjectId }; quantidade: number }[] }>(
    'itens.produto',
  );

  const itens = carrinho.itens
    .filter((item) => item.produto) // ignora produtos que possam ter sido removidos
    .map((item) => {
      const produto = item.produto as unknown as IProduto & { _id: Types.ObjectId };
      const precoAtual = produto.preco;
      return {
        produtoId: produto._id,
        nome: produto.nome,
        precoAtual,
        imagemUrl: produto.imagemUrl,
        estoqueDisponivel: produto.estoque,
        quantidade: item.quantidade,
        subtotal: Number((precoAtual * item.quantidade).toFixed(2)),
      };
    });

  const total = Number(itens.reduce((acc, i) => acc + i.subtotal, 0).toFixed(2));
  return { id: carrinho.id, itens, total };
}

/** GET /api/carrinho */
export const obterCarrinho = asyncHandler(async (req: Request, res: Response) => {
  const carrinho = await getOrCreateCarrinho(req.user!.id);
  res.json(await serializeCarrinho(carrinho));
});

/** POST /api/carrinho/itens */
export const adicionarItem = asyncHandler(async (req: Request, res: Response) => {
  const { produtoId, quantidade } = req.body as z.infer<typeof addItemSchema>;
  const carrinho = await getOrCreateCarrinho(req.user!.id);

  const existente = carrinho.itens.find((i) => i.produto.toString() === produtoId);
  if (existente) {
    existente.quantidade += quantidade;
  } else {
    carrinho.itens.push({ produto: new Types.ObjectId(produtoId), quantidade });
  }
  await carrinho.save();
  res.status(201).json(await serializeCarrinho(carrinho));
});

/** PUT /api/carrinho/itens/:produtoId */
export const atualizarItem = asyncHandler(async (req: Request, res: Response) => {
  const { quantidade } = req.body as z.infer<typeof updateItemSchema>;
  const carrinho = await getOrCreateCarrinho(req.user!.id);

  const item = carrinho.itens.find((i) => i.produto.toString() === req.params.produtoId);
  if (!item) throw new AppError('Item nao esta no carrinho', 404);
  item.quantidade = quantidade;
  await carrinho.save();
  res.json(await serializeCarrinho(carrinho));
});

/** DELETE /api/carrinho/itens/:produtoId */
export const removerItem = asyncHandler(async (req: Request, res: Response) => {
  const carrinho = await getOrCreateCarrinho(req.user!.id);
  carrinho.itens = carrinho.itens.filter((i) => i.produto.toString() !== req.params.produtoId);
  await carrinho.save();
  res.json(await serializeCarrinho(carrinho));
});
