import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';

const app = createApp();

/**
 * Teste de integracao do fluxo completo via HTTP, validando o encadeamento
 * auth -> produtos -> carrinho -> checkout -> analytics e a documentacao.
 */
describe('API end-to-end (HTTP)', () => {
  it('cobre o fluxo do primeiro registro ate o checkout e relatorios', async () => {
    // 1) Primeiro registro vira admin
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Admin', email: 'admin@loja.com', senha: 'senha123' })
      .expect(201);
    expect(reg.body.usuario.role).toBe('admin');
    const adminToken = reg.body.token as string;

    // 2) Cliente comum
    const cli = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Cliente', email: 'cliente@loja.com', senha: 'senha123' })
      .expect(201);
    expect(cli.body.usuario.role).toBe('cliente');
    const clienteToken = cli.body.token as string;

    // 3) Rota protegida nega sem token
    await request(app).get('/api/auth/me').expect(401);

    // 4) Cliente NAO pode criar produto (403)
    await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${clienteToken}`)
      .send({ nome: 'X', preco: 10, estoque: 1, categoria: 'roupa' })
      .expect(403);

    // 5) Admin cria produtos com atributos flexiveis
    const camiseta = await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nome: 'Camiseta Azul', descricao: 'algodao', preco: 100, estoque: 10,
        categoria: 'roupa', atributos: { cor: 'azul', tamanho: 'M' },
      })
      .expect(201);

    await request(app)
      .post('/api/produtos')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nome: 'Notebook', descricao: 'i7 16gb', preco: 5000, estoque: 5,
        categoria: 'eletronico', atributos: { ram: '16GB' },
      })
      .expect(201);

    // 6) Filtro dinamico por categoria + faixa de preco
    const filtrado = await request(app)
      .get('/api/produtos?categoria=roupa&precoMax=200')
      .expect(200);
    expect(filtrado.body.itens).toHaveLength(1);
    expect(filtrado.body.itens[0].nome).toBe('Camiseta Azul');

    // 7) Busca textual
    const busca = await request(app).get('/api/produtos?q=notebook').expect(200);
    expect(busca.body.itens[0].nome).toBe('Notebook');

    // 8) Cliente adiciona ao carrinho e finaliza compra
    await request(app)
      .post('/api/carrinho/itens')
      .set('Authorization', `Bearer ${clienteToken}`)
      .send({ produtoId: camiseta.body._id, quantidade: 2 })
      .expect(201);

    const pedido = await request(app)
      .post('/api/pedidos/checkout')
      .set('Authorization', `Bearer ${clienteToken}`)
      .expect(201);
    expect(pedido.body.total).toBe(200);
    expect(pedido.body.itens[0]).toMatchObject({ nome: 'Camiseta Azul', preco: 100 });

    // 9) Estoque decrementado
    const prod = await request(app).get(`/api/produtos/${camiseta.body._id}`).expect(200);
    expect(prod.body.estoque).toBe(8);

    // 10) Analytics restrito a admin
    await request(app)
      .get('/api/analytics/mais-vendidos')
      .set('Authorization', `Bearer ${clienteToken}`)
      .expect(403);

    const relatorio = await request(app)
      .get('/api/analytics/mais-vendidos')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const roupa = relatorio.body.find((r: { categoria: string }) => r.categoria === 'roupa');
    expect(roupa.produtos[0].nome).toBe('Camiseta Azul');
  });

  it('expoe a especificacao Swagger em /api-docs.json', async () => {
    const res = await request(app).get('/api-docs.json').expect(200);
    expect(res.body.openapi).toBe('3.0.0');
    expect(res.body.paths['/produtos']).toBeDefined();
    expect(res.body.paths['/pedidos/checkout']).toBeDefined();
  });
});
