import { api } from './client';
import {
  Carrinho,
  ListaProdutos,
  Pedido,
  Produto,
  ProdutoFiltros,
  Usuario,
} from './types';

interface AuthResposta {
  token: string;
  usuario: Usuario;
}

// ---- Auth ----
export const authApi = {
  register: (dados: { nome: string; email: string; senha: string }) =>
    api.post<AuthResposta>('/auth/register', dados).then((r) => r.data),
  login: (dados: { email: string; senha: string }) =>
    api.post<AuthResposta>('/auth/login', dados).then((r) => r.data),
  me: () => api.get<{ usuario: Usuario }>('/auth/me').then((r) => r.data.usuario),
};

// ---- Produtos ----
export const produtoApi = {
  listar: (filtros: ProdutoFiltros = {}) =>
    api.get<ListaProdutos>('/produtos', { params: filtros }).then((r) => r.data),
  obter: (id: string) => api.get<Produto>(`/produtos/${id}`).then((r) => r.data),
  categorias: () => api.get<string[]>('/produtos/categorias').then((r) => r.data),
  criar: (dados: Partial<Produto>) => api.post<Produto>('/produtos', dados).then((r) => r.data),
  atualizar: (id: string, dados: Partial<Produto>) =>
    api.put<Produto>(`/produtos/${id}`, dados).then((r) => r.data),
  remover: (id: string) => api.delete(`/produtos/${id}`).then(() => undefined),
};

// ---- Carrinho ----
export const carrinhoApi = {
  obter: () => api.get<Carrinho>('/carrinho').then((r) => r.data),
  adicionar: (produtoId: string, quantidade = 1) =>
    api.post<Carrinho>('/carrinho/itens', { produtoId, quantidade }).then((r) => r.data),
  atualizar: (produtoId: string, quantidade: number) =>
    api.put<Carrinho>(`/carrinho/itens/${produtoId}`, { quantidade }).then((r) => r.data),
  remover: (produtoId: string) =>
    api.delete<Carrinho>(`/carrinho/itens/${produtoId}`).then((r) => r.data),
};

// ---- Pedidos ----
export const pedidoApi = {
  checkout: () => api.post<Pedido>('/pedidos/checkout').then((r) => r.data),
  meus: () => api.get<Pedido[]>('/pedidos').then((r) => r.data),
};

// ---- Analytics (admin) ----
export interface MaisVendidosCategoria {
  categoria: string;
  produtos: { produtoId: string; nome: string; totalVendido: number; receita: number }[];
}
export interface TicketMes {
  ano: number;
  mes: number;
  pedidos: number;
  ticketMedio: number;
  receita: number;
}
export const analyticsApi = {
  maisVendidos: () =>
    api.get<MaisVendidosCategoria[]>('/analytics/mais-vendidos').then((r) => r.data),
  ticketMedio: () => api.get<TicketMes[]>('/analytics/ticket-medio').then((r) => r.data),
};
