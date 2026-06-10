export type Role = 'admin' | 'cliente';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: Role;
}

export interface Produto {
  _id: string;
  nome: string;
  descricao: string;
  preco: number;
  estoque: number;
  categoria: string;
  imagemUrl?: string;
  atributos: Record<string, unknown>;
  createdAt: string;
}

export interface Paginacao {
  page: number;
  limit: number;
  total: number;
  totalPaginas: number;
}

export interface ListaProdutos {
  itens: Produto[];
  paginacao: Paginacao;
}

export interface CarrinhoItem {
  produtoId: string;
  nome: string;
  precoAtual: number;
  imagemUrl?: string;
  estoqueDisponivel: number;
  quantidade: number;
  subtotal: number;
}

export interface Carrinho {
  id: string;
  itens: CarrinhoItem[];
  total: number;
}

export interface PedidoItem {
  produtoId: string;
  nome: string;
  preco: number;
  quantidade: number;
  subtotal: number;
}

export interface Pedido {
  _id: string;
  itens: PedidoItem[];
  total: number;
  status: 'pago' | 'cancelado';
  createdAt: string;
}

export interface ProdutoFiltros {
  categoria?: string;
  precoMin?: number;
  precoMax?: number;
  q?: string;
  sort?: 'preco_asc' | 'preco_desc';
  page?: number;
}
