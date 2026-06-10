import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { Produto } from '../models/Produto';
import { buildProductFilter, ProdutoQuery } from '../utils/buildProductFilter';

export const produtoSchema = z.object({
  nome: z.string().min(2),
  descricao: z.string().optional().default(''),
  preco: z.number().nonnegative(),
  estoque: z.number().int().nonnegative().default(0),
  categoria: z.string().min(2),
  imagemUrl: z.string().url().optional(),
  // atributos: objeto livre (schema flexivel)
  atributos: z.record(z.string(), z.unknown()).optional().default({}),
});

export const produtoUpdateSchema = produtoSchema.partial();

/**
 * GET /api/produtos
 * Listagem com filtros dinamicos, busca textual, ordenacao e paginacao.
 */
export const listarProdutos = asyncHandler(async (req: Request, res: Response) => {
  const { filter, hasTextSearch } = buildProductFilter(req.query as ProdutoQuery);

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  // Em busca textual, ordena por relevancia ($meta textScore); senao por preco.
  const projection = hasTextSearch ? { score: { $meta: 'textScore' } } : {};
  const sort = hasTextSearch
    ? { score: { $meta: 'textScore' } }
    : (parseSort(req.query.sort as string | undefined));

  const [itens, total] = await Promise.all([
    Produto.find(filter, projection).sort(sort as never).skip(skip).limit(limit),
    Produto.countDocuments(filter),
  ]);

  res.json({
    itens,
    paginacao: { page, limit, total, totalPaginas: Math.ceil(total / limit) },
  });
});

function parseSort(sort?: string): Record<string, 1 | -1> {
  switch (sort) {
    case 'preco_asc':
      return { preco: 1 };
    case 'preco_desc':
      return { preco: -1 };
    default:
      return { createdAt: -1 };
  }
}

/** GET /api/produtos/:id */
export const obterProduto = asyncHandler(async (req: Request, res: Response) => {
  const produto = await Produto.findById(req.params.id);
  if (!produto) throw new AppError('Produto nao encontrado', 404);
  res.json(produto);
});

/** POST /api/produtos (admin) */
export const criarProduto = asyncHandler(async (req: Request, res: Response) => {
  const produto = await Produto.create(req.body);
  res.status(201).json(produto);
});

/** PUT /api/produtos/:id (admin) */
export const atualizarProduto = asyncHandler(async (req: Request, res: Response) => {
  const produto = await Produto.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!produto) throw new AppError('Produto nao encontrado', 404);
  res.json(produto);
});

/** DELETE /api/produtos/:id (admin) */
export const removerProduto = asyncHandler(async (req: Request, res: Response) => {
  const produto = await Produto.findByIdAndDelete(req.params.id);
  if (!produto) throw new AppError('Produto nao encontrado', 404);
  res.status(204).send();
});

/** GET /api/produtos/categorias -> lista de categorias distintas (para filtros no front). */
export const listarCategorias = asyncHandler(async (_req: Request, res: Response) => {
  const categorias = await Produto.distinct('categoria');
  res.json(categorias);
});
