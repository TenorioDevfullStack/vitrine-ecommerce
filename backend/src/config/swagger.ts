import path from 'path';
import { Express } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { env } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-commerce API',
      version: '1.0.0',
      description:
        'API de e-commerce com foco em MongoDB avancado: schema flexivel, ' +
        'aggregations, indices justificados e transacao multi-documento no checkout.',
    },
    servers: [{ url: `http://localhost:${env.port}/api` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  // Le as anotacoes @openapi tanto em dev (.ts) quanto no build (.js).
  // glob exige barras normais, inclusive no Windows -> normaliza os separadores.
  apis: [
    path.join(__dirname, '../routes/*.ts').replace(/\\/g, '/'),
    path.join(__dirname, '../routes/*.js').replace(/\\/g, '/'),
  ],
};

const spec = swaggerJsdoc(options);

export function setupSwagger(app: Express) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
  // JSON cru da especificacao (util para importar no Postman/Insomnia).
  app.get('/api-docs.json', (_req, res) => res.json(spec));
}
