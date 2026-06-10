import { Request, Response } from 'express';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { Pedido } from '../models/Pedido';
import { finalizarPedido } from '../services/checkout';

/** POST /api/pedidos/checkout -> finaliza o pedido (transacao atomica). */
export const checkout = asyncHandler(async (req: Request, res: Response) => {
  const pedido = await finalizarPedido(req.user!.id);
  res.status(201).json(pedido);
});

/** GET /api/pedidos -> pedidos do usuario autenticado. */
export const listarMeusPedidos = asyncHandler(async (req: Request, res: Response) => {
  const pedidos = await Pedido.find({ usuario: req.user!.id }).sort({ createdAt: -1 });
  res.json(pedidos);
});

/** GET /api/pedidos/:id -> detalhe (apenas dono ou admin). */
export const obterPedido = asyncHandler(async (req: Request, res: Response) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) throw new AppError('Pedido nao encontrado', 404);
  const ehDono = pedido.usuario.toString() === req.user!.id;
  if (!ehDono && req.user!.role !== 'admin') {
    throw new AppError('Acesso negado', 403);
  }
  res.json(pedido);
});
