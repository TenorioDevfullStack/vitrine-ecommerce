import { Role } from '../models/Usuario';

/**
 * Estende o Request do Express para carregar o usuario autenticado,
 * preenchido pelo middleware `auth` apos validar o JWT.
 */
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

export {};
