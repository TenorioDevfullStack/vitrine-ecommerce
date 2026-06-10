import { NextFunction, Request, Response } from 'express';
import { AppError } from './errorHandler';
import { verifyToken } from '../utils/jwt';

/**
 * Exige um JWT valido no header `Authorization: Bearer <token>`.
 * Em caso de sucesso, popula `req.user` com { id, role }.
 */
export function auth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new AppError('Token de autenticacao ausente', 401);
  }
  try {
    const payload = verifyToken(header.slice(7));
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    throw new AppError('Token invalido ou expirado', 401);
  }
}

/**
 * Restringe a rota a administradores. Deve ser usado APOS o middleware `auth`.
 */
export function isAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    throw new AppError('Acesso restrito a administradores', 403);
  }
  next();
}
