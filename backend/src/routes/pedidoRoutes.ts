import { Router } from 'express';
import { checkout, listarMeusPedidos, obterPedido } from '../controllers/pedidoController';
import { auth } from '../middleware/auth';

const router = Router();

router.use(auth);

/**
 * @openapi
 * /pedidos/checkout:
 *   post:
 *     tags: [Pedidos]
 *     summary: Finaliza o pedido a partir do carrinho (transacao atomica)
 *     description: Decrementa estoque e cria o pedido com snapshot dos itens de forma atomica. Faz rollback se faltar estoque.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Pedido criado }
 *       409: { description: Estoque insuficiente (transacao revertida) }
 */
router.post('/checkout', checkout);

/**
 * @openapi
 * /pedidos:
 *   get:
 *     tags: [Pedidos]
 *     summary: Lista os pedidos do usuario autenticado
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de pedidos }
 */
router.get('/', listarMeusPedidos);

/**
 * @openapi
 * /pedidos/{id}:
 *   get:
 *     tags: [Pedidos]
 *     summary: Detalha um pedido (dono ou admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Pedido }
 *       403: { description: Acesso negado }
 */
router.get('/:id', obterPedido);

export default router;
