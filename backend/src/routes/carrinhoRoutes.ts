import { Router } from 'express';
import {
  adicionarItem,
  addItemSchema,
  atualizarItem,
  obterCarrinho,
  removerItem,
  updateItemSchema,
} from '../controllers/carrinhoController';
import { auth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

// Todas as rotas do carrinho exigem autenticacao.
router.use(auth);

/**
 * @openapi
 * /carrinho:
 *   get:
 *     tags: [Carrinho]
 *     summary: Retorna o carrinho do usuario com precos recalculados (referencing)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Carrinho }
 */
router.get('/', obterCarrinho);

/**
 * @openapi
 * /carrinho/itens:
 *   post:
 *     tags: [Carrinho]
 *     summary: Adiciona um item ao carrinho
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [produtoId]
 *             properties:
 *               produtoId: { type: string }
 *               quantidade: { type: integer }
 *     responses:
 *       201: { description: Carrinho atualizado }
 */
router.post('/itens', validateBody(addItemSchema), adicionarItem);

/**
 * @openapi
 * /carrinho/itens/{produtoId}:
 *   put:
 *     tags: [Carrinho]
 *     summary: Atualiza a quantidade de um item
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: produtoId, required: true, schema: { type: string } }
 *   delete:
 *     tags: [Carrinho]
 *     summary: Remove um item do carrinho
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: produtoId, required: true, schema: { type: string } }
 */
router.put('/itens/:produtoId', validateBody(updateItemSchema), atualizarItem);
router.delete('/itens/:produtoId', removerItem);

export default router;
