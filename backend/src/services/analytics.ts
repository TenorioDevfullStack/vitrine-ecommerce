import { PipelineStage } from 'mongoose';
import { Pedido } from '../models/Pedido';

/**
 * Relatorios construidos com aggregation pipelines reais do MongoDB.
 * Demonstram $unwind, $group, $lookup, $match e operadores de data/aritmetica.
 */

/**
 * Produtos mais vendidos POR CATEGORIA.
 * Fluxo: explode os itens embutidos ($unwind) -> agrega por produto ($group) ->
 * junta com a colecao `produtos` para descobrir a categoria atual ($lookup) ->
 * reagrupa por categoria e devolve o top 5 de cada uma.
 */
export async function maisVendidosPorCategoria(limitePorCategoria = 5) {
  const pipeline: PipelineStage[] = [
    { $match: { status: 'pago' } },
    { $unwind: '$itens' },
    {
      $group: {
        _id: '$itens.produtoId',
        nome: { $first: '$itens.nome' },
        totalVendido: { $sum: '$itens.quantidade' },
        receita: { $sum: '$itens.subtotal' },
      },
    },
    // $lookup: junta o resultado com a colecao de produtos para obter a categoria.
    { $lookup: { from: 'produtos', localField: '_id', foreignField: '_id', as: 'produto' } },
    { $unwind: '$produto' },
    { $sort: { totalVendido: -1 } },
    {
      $group: {
        _id: '$produto.categoria',
        produtos: {
          $push: {
            produtoId: '$_id',
            nome: '$nome',
            totalVendido: '$totalVendido',
            receita: '$receita',
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        categoria: '$_id',
        produtos: { $slice: ['$produtos', limitePorCategoria] },
      },
    },
    { $sort: { categoria: 1 } },
  ];

  return Pedido.aggregate(pipeline);
}

/**
 * Ticket medio (valor medio do pedido) agrupado por mes.
 * Usa operadores de data ($year/$month) e $avg.
 */
export async function ticketMedioPorMes() {
  const pipeline: PipelineStage[] = [
    { $match: { status: 'pago' } },
    {
      $group: {
        _id: { ano: { $year: '$createdAt' }, mes: { $month: '$createdAt' } },
        ticketMedio: { $avg: '$total' },
        pedidos: { $sum: 1 },
        receita: { $sum: '$total' },
      },
    },
    { $sort: { '_id.ano': 1, '_id.mes': 1 } },
    {
      $project: {
        _id: 0,
        ano: '$_id.ano',
        mes: '$_id.mes',
        pedidos: 1,
        ticketMedio: { $round: ['$ticketMedio', 2] },
        receita: { $round: ['$receita', 2] },
      },
    },
  ];

  return Pedido.aggregate(pipeline);
}

/**
 * Receita total dentro de um periodo. $match por faixa de datas + $group somando.
 */
export async function receitaPorPeriodo(inicio: Date, fim: Date) {
  const pipeline: PipelineStage[] = [
    { $match: { status: 'pago', createdAt: { $gte: inicio, $lte: fim } } },
    {
      $group: {
        _id: null,
        receita: { $sum: '$total' },
        pedidos: { $sum: 1 },
        ticketMedio: { $avg: '$total' },
      },
    },
    {
      $project: {
        _id: 0,
        receita: { $round: ['$receita', 2] },
        pedidos: 1,
        ticketMedio: { $round: ['$ticketMedio', 2] },
      },
    },
  ];

  const [resultado] = await Pedido.aggregate(pipeline);
  return resultado ?? { receita: 0, pedidos: 0, ticketMedio: 0 };
}
