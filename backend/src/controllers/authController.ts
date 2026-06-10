import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { Usuario, UsuarioDoc } from '../models/Usuario';
import { signToken } from '../utils/jwt';

export const registerSchema = z.object({
  nome: z.string().min(2, 'Nome muito curto'),
  email: z.string().email('Email invalido'),
  senha: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().email('Email invalido'),
  senha: z.string().min(1, 'Informe a senha'),
});

function toPublic(usuario: UsuarioDoc) {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role };
}

/** POST /api/auth/register */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { nome, email, senha } = req.body as z.infer<typeof registerSchema>;
  const senhaHash = await bcrypt.hash(senha, 10);
  // O primeiro usuario do sistema vira admin para facilitar o setup do portfolio.
  const role = (await Usuario.estimatedDocumentCount()) === 0 ? 'admin' : 'cliente';

  const usuario = await Usuario.create({ nome, email, senhaHash, role });
  const token = signToken({ id: usuario.id, role: usuario.role });
  res.status(201).json({ token, usuario: toPublic(usuario) });
});

/** POST /api/auth/login */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, senha } = req.body as z.infer<typeof loginSchema>;
  // +senhaHash porque o campo tem select:false no schema.
  const usuario = await Usuario.findOne({ email }).select('+senhaHash');
  if (!usuario || !(await bcrypt.compare(senha, usuario.senhaHash))) {
    throw new AppError('Credenciais invalidas', 401);
  }
  const token = signToken({ id: usuario.id, role: usuario.role });
  res.json({ token, usuario: toPublic(usuario) });
});

/** GET /api/auth/me (rota protegida) */
export const me = asyncHandler(async (req: Request, res: Response) => {
  const usuario = await Usuario.findById(req.user!.id);
  if (!usuario) throw new AppError('Usuario nao encontrado', 404);
  res.json({ usuario: toPublic(usuario) });
});
