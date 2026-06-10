import { Router } from 'express';
import analyticsRoutes from './analyticsRoutes';
import authRoutes from './authRoutes';
import carrinhoRoutes from './carrinhoRoutes';
import pedidoRoutes from './pedidoRoutes';
import produtoRoutes from './produtoRoutes';

/**
 * Roteador raiz da API (montado em /api pelo app).
 * Os sub-roteadores de cada recurso (auth, produtos, carrinho, pedidos, analytics)
 * sao registrados aqui conforme as fases sao implementadas.
 */
const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/produtos', produtoRoutes);
router.use('/carrinho', carrinhoRoutes);
router.use('/pedidos', pedidoRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
