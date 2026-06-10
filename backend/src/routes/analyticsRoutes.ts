import { Router } from 'express';
import {
  getMaisVendidos,
  getReceita,
  getTicketMedio,
} from '../controllers/analyticsController';
import { auth, isAdmin } from '../middleware/auth';

const router = Router();

// Relatorios sao restritos a administradores.
router.use(auth, isAdmin);

/**
 * @openapi
 * /analytics/mais-vendidos:
 *   get:
 *     tags: [Analytics]
 *     summary: Produtos mais vendidos por categoria ($unwind + $group + $lookup)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Top produtos por categoria }
 */
router.get('/mais-vendidos', getMaisVendidos);

/**
 * @openapi
 * /analytics/ticket-medio:
 *   get:
 *     tags: [Analytics]
 *     summary: Ticket medio por mes ($group + $avg sobre datas)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Ticket medio mensal }
 */
router.get('/ticket-medio', getTicketMedio);

/**
 * @openapi
 * /analytics/receita:
 *   get:
 *     tags: [Analytics]
 *     summary: Receita por periodo ($match por datas + $group)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: inicio, schema: { type: string, format: date } }
 *       - { in: query, name: fim, schema: { type: string, format: date } }
 *     responses:
 *       200: { description: Receita agregada no periodo }
 */
router.get('/receita', getReceita);

export default router;
