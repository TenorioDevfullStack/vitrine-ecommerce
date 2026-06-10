import { describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { Pedido } from '../models/Pedido';
import { Produto } from '../models/Produto';
import {
  maisVendidosPorCategoria,
  receitaPorPeriodo,
  ticketMedioPorMes,
} from '../services/analytics';

const usuario = new Types.ObjectId();

async function semear() {
  const camiseta = await Produto.create({ nome: 'Camiseta', preco: 100, estoque: 99, categoria: 'roupa' });
  const calca = await Produto.create({ nome: 'Calca', preco: 200, estoque: 99, categoria: 'roupa' });
  const fone = await Produto.create({ nome: 'Fone', preco: 300, estoque: 99, categoria: 'eletronico' });

  // Pedido em janeiro/2025: total 100*2 + 300*1 = 500
  await Pedido.create({
    usuario,
    createdAt: new Date('2025-01-10'),
    status: 'pago',
    total: 500,
    itens: [
      { produtoId: camiseta._id, nome: 'Camiseta', preco: 100, quantidade: 2, subtotal: 200 },
      { produtoId: fone._id, nome: 'Fone', preco: 300, quantidade: 1, subtotal: 300 },
    ],
  });
  // Pedido em fevereiro/2025: total 200*1 = 200
  await Pedido.create({
    usuario,
    createdAt: new Date('2025-02-05'),
    status: 'pago',
    total: 200,
    itens: [{ produtoId: calca._id, nome: 'Calca', preco: 200, quantidade: 1, subtotal: 200 }],
  });

  return { camiseta, calca, fone };
}

describe('aggregations de analytics', () => {
  it('mais vendidos por categoria ($unwind + $group + $lookup)', async () => {
    await semear();
    const resultado = await maisVendidosPorCategoria();

    const roupa = resultado.find((r) => r.categoria === 'roupa');
    const eletronico = resultado.find((r) => r.categoria === 'eletronico');

    // roupa tem 2 produtos (camiseta vendeu 2, calca 1) -> camiseta primeiro
    expect(roupa.produtos).toHaveLength(2);
    expect(roupa.produtos[0].nome).toBe('Camiseta');
    expect(roupa.produtos[0].totalVendido).toBe(2);
    expect(eletronico.produtos[0]).toMatchObject({ nome: 'Fone', totalVendido: 1, receita: 300 });
  });

  it('ticket medio por mes ($group + $avg)', async () => {
    await semear();
    const meses = await ticketMedioPorMes();

    expect(meses).toHaveLength(2);
    expect(meses[0]).toMatchObject({ ano: 2025, mes: 1, ticketMedio: 500, pedidos: 1 });
    expect(meses[1]).toMatchObject({ ano: 2025, mes: 2, ticketMedio: 200, pedidos: 1 });
  });

  it('receita por periodo ($match por datas + $group)', async () => {
    await semear();

    const soJaneiro = await receitaPorPeriodo(new Date('2025-01-01'), new Date('2025-01-31'));
    expect(soJaneiro).toMatchObject({ receita: 500, pedidos: 1 });

    const anoTodo = await receitaPorPeriodo(new Date('2025-01-01'), new Date('2025-12-31'));
    expect(anoTodo).toMatchObject({ receita: 700, pedidos: 2, ticketMedio: 350 });
  });
});
