import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

/**
 * Valida e tipa `req.body` contra um schema Zod. Se invalido, o ZodError e
 * capturado pelo errorHandler e vira uma resposta 422 com os campos com erro.
 */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
}
