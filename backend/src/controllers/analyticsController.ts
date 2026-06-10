import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import {
  maisVendidosPorCategoria,
  receitaPorPeriodo,
  ticketMedioPorMes,
} from '../services/analytics';

/** GET /api/analytics/mais-vendidos */
export const getMaisVendidos = asyncHandler(async (_req: Request, res: Response) => {
  res.json(await maisVendidosPorCategoria());
});

/** GET /api/analytics/ticket-medio */
export const getTicketMedio = asyncHandler(async (_req: Request, res: Response) => {
  res.json(await ticketMedioPorMes());
});

/** GET /api/analytics/receita?inicio=&fim= */
export const getReceita = asyncHandler(async (req: Request, res: Response) => {
  const inicio = req.query.inicio ? new Date(String(req.query.inicio)) : new Date('1970-01-01');
  const fim = req.query.fim ? new Date(String(req.query.fim)) : new Date();
  res.json(await receitaPorPeriodo(inicio, fim));
});
