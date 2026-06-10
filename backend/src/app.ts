import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { setupSwagger } from './config/swagger';
import { errorHandler } from './middleware/errorHandler';
import apiRouter from './routes';

/**
 * Cria a instancia do Express ja configurada (sem subir o servidor).
 * Separar `app` de `server` permite importar o app nos testes de integracao.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json());

  app.use('/api', apiRouter);

  // Documentacao interativa em /api-docs (Swagger UI).
  setupSwagger(app);

  // 404 para rotas nao encontradas
  app.use((_req, res) => res.status(404).json({ error: 'Rota nao encontrada' }));

  app.use(errorHandler);

  return app;
}
