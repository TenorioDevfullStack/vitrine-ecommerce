import { describe, expect, it } from 'vitest';
import { Carrinho } from '../models/Carrinho';
import { Pedido } from '../models/Pedido';
import { Produto } from '../models/Produto';
import { Usuario } from '../models/Usuario';
import { finalizarPedido } from '../services/checkout';

async function criarUsuario() {
  return Usuario.create({ nome: 'T', email: `t${Date.now()}@x.com`, senhaHash: 'h', role: 'cliente' });
}

describe('checkout (transacao multi-documento)', () => {
  it('decrementa estoque, cria pedido com snapshot e esvazia o carrinho', async () => {
    const usuario = await criarUsuario();
    const produto = await Produto.create({
      nome: 'Camiseta', preco: 100, estoque: 10, categoria: 'roupa', atributos: { cor: 'azul' },
    });
    await Carrinho.create({ usuario: usuario._id, itens: [{ produto: produto._id, quantidade: 3 }] });

    const pedido = await finalizarPedido(usuario.id);

    // pedido com snapshot do preco
    expect(pedido.total).toBe(300);
    expect(pedido.itens[0]).toMatchObject({ nome: 'Camiseta', preco: 100, quantidade: 3, subtotal: 300 });

    // estoque decrementado
    const atualizado = await Produto.findById(produto._id);
    expect(atualizado?.estoque).toBe(7);

    // carrinho esvaziado
    const carrinho = await Carrinho.findOne({ usuario: usuario._id });
    expect(carrinho?.itens).toHaveLength(0);
  });

  it('preserva o snapshot mesmo se o preco do produto mudar depois', async () => {
    const usuario = await criarUsuario();
    const produto = await Produto.create({ nome: 'Fone', preco: 200, estoque: 5, categoria: 'eletronico' });
    await Carrinho.create({ usuario: usuario._id, itens: [{ produto: produto._id, quantidade: 1 }] });

    const pedido = await finalizarPedido(usuario.id);
    await Produto.updateOne({ _id: produto._id }, { preco: 999 });

    const pedidoPersistido = await Pedido.findById(pedido._id);
    // o pedido continua mostrando 200, nao 999
    expect(pedidoPersistido?.itens[0].preco).toBe(200);
    expect(pedidoPersistido?.total).toBe(200);
  });

  it('faz ROLLBACK quando falta estoque: nada e alterado', async () => {
    const usuario = await criarUsuario();
    const ok = await Produto.create({ nome: 'OK', preco: 50, estoque: 10, categoria: 'roupa' });
    const semEstoque = await Produto.create({ nome: 'Esgotado', preco: 50, estoque: 1, categoria: 'roupa' });
    await Carrinho.create({
      usuario: usuario._id,
      itens: [
        { produto: ok._id, quantidade: 2 },
        { produto: semEstoque._id, quantidade: 5 }, // estoque insuficiente -> aborta tudo
      ],
    });

    await expect(finalizarPedido(usuario.id)).rejects.toThrow(/Estoque insuficiente/);

    // rollback: estoque do primeiro produto NAO foi decrementado
    expect((await Produto.findById(ok._id))?.estoque).toBe(10);
    // nenhum pedido criado
    expect(await Pedido.countDocuments()).toBe(0);
    // carrinho intacto
    expect((await Carrinho.findOne({ usuario: usuario._id }))?.itens).toHaveLength(2);
  });

  it('rejeita carrinho vazio', async () => {
    const usuario = await criarUsuario();
    await Carrinho.create({ usuario: usuario._id, itens: [] });
    await expect(finalizarPedido(usuario.id)).rejects.toThrow(/vazio/);
  });
});
