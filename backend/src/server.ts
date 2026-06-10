import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  await connectDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[api] Servidor ouvindo em http://localhost:${env.port}`);
    console.log(`[api] Documentacao Swagger em http://localhost:${env.port}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('[fatal] Falha ao iniciar a aplicacao:', err);
  process.exit(1);
});
