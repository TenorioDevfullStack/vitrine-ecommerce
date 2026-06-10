import { Router } from 'express';
import { login, loginSchema, me, register, registerSchema } from '../controllers/authController';
import { auth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Registra um novo usuario (o primeiro vira admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome: { type: string }
 *               email: { type: string }
 *               senha: { type: string }
 *     responses:
 *       201: { description: Usuario criado, retorna token JWT }
 */
router.post('/register', validateBody(registerSchema), register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Autentica e retorna um token JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email: { type: string }
 *               senha: { type: string }
 *     responses:
 *       200: { description: Token JWT }
 *       401: { description: Credenciais invalidas }
 */
router.post('/login', validateBody(loginSchema), login);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Retorna o usuario autenticado
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Dados do usuario }
 *       401: { description: Nao autenticado }
 */
router.get('/me', auth, me);

export default router;
