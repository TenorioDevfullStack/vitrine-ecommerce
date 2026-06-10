import { Router } from 'express';
import {
  atualizarProduto,
  criarProduto,
  listarCategorias,
  listarProdutos,
  obterProduto,
  produtoSchema,
  produtoUpdateSchema,
  removerProduto,
} from '../controllers/produtoController';
import { auth, isAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

/**
 * @openapi
 * /produtos:
 *   get:
 *     tags: [Produtos]
 *     summary: Lista produtos com filtros dinamicos, busca textual e paginacao
 *     parameters:
 *       - { in: query, name: categoria, schema: { type: string }, description: Filtra por categoria }
 *       - { in: query, name: precoMin, schema: { type: number } }
 *       - { in: query, name: precoMax, schema: { type: number } }
 *       - { in: query, name: q, schema: { type: string }, description: Busca textual (nome/descricao) }
 *       - { in: query, name: sort, schema: { type: string, enum: [preco_asc, preco_desc] } }
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *     responses:
 *       200: { description: Lista paginada de produtos }
 */
router.get('/', listarProdutos);

/**
 * @openapi
 * /produtos/categorias:
 *   get:
 *     tags: [Produtos]
 *     summary: Lista as categorias distintas existentes
 *     responses:
 *       200: { description: Array de categorias }
 */
router.get('/categorias', listarCategorias);

/**
 * @openapi
 * /produtos/{id}:
 *   get:
 *     tags: [Produtos]
 *     summary: Detalha um produto
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Produto }
 *       404: { description: Nao encontrado }
 */
router.get('/:id', obterProduto);

/**
 * @openapi
 * /produtos:
 *   post:
 *     tags: [Produtos]
 *     summary: Cria um produto (somente admin)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Produto criado }
 *       403: { description: Acesso restrito }
 */
router.post('/', auth, isAdmin, validateBody(produtoSchema), criarProduto);

/**
 * @openapi
 * /produtos/{id}:
 *   put:
 *     tags: [Produtos]
 *     summary: Atualiza um produto (somente admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Produto atualizado }
 *   delete:
 *     tags: [Produtos]
 *     summary: Remove um produto (somente admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       204: { description: Removido }
 */
router.put('/:id', auth, isAdmin, validateBody(produtoUpdateSchema), atualizarProduto);
router.delete('/:id', auth, isAdmin, removerProduto);

export default router;
