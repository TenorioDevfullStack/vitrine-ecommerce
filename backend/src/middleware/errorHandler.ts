import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

/**
 * Erro de dominio com status HTTP. Use `throw new AppError('mensagem', 404)`
 * nos controllers/services para respostas de erro consistentes.
 */
export class AppError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
    this.name = 'AppError';
  }
}

// Wrapper para controllers async: encaminha rejeicoes ao errorHandler.
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(422).json({
      error: 'Dados invalidos',
      details: err.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message })),
    });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }

  // Erro de chave duplicada do Mongo (ex.: email ja cadastrado)
  if (typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000) {
    return res.status(409).json({ error: 'Registro duplicado', details: (err as { keyValue?: unknown }).keyValue });
  }

  console.error('[erro nao tratado]', err);
  return res.status(500).json({ error: 'Erro interno do servidor' });
}
