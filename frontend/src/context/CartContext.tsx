import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { carrinhoApi, pedidoApi } from '../api/endpoints';
import { Carrinho, Pedido } from '../api/types';
import { useAuth } from './AuthContext';

interface CartContextValue {
  carrinho: Carrinho | null;
  quantidadeItens: number;
  adicionar: (produtoId: string, quantidade?: number) => Promise<void>;
  atualizar: (produtoId: string, quantidade: number) => Promise<void>;
  remover: (produtoId: string) => Promise<void>;
  checkout: () => Promise<Pedido>;
  recarregar: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [carrinho, setCarrinho] = useState<Carrinho | null>(null);

  const recarregar = useCallback(async () => {
    if (!usuario) {
      setCarrinho(null);
      return;
    }
    setCarrinho(await carrinhoApi.obter());
  }, [usuario]);

  // Sincroniza o carrinho ao logar/deslogar.
  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  async function adicionar(produtoId: string, quantidade = 1) {
    setCarrinho(await carrinhoApi.adicionar(produtoId, quantidade));
  }
  async function atualizar(produtoId: string, quantidade: number) {
    setCarrinho(await carrinhoApi.atualizar(produtoId, quantidade));
  }
  async function remover(produtoId: string) {
    setCarrinho(await carrinhoApi.remover(produtoId));
  }
  async function checkout() {
    const pedido = await pedidoApi.checkout();
    await recarregar();
    return pedido;
  }

  const quantidadeItens = carrinho?.itens.reduce((acc, i) => acc + i.quantidade, 0) ?? 0;

  return (
    <CartContext.Provider
      value={{ carrinho, quantidadeItens, adicionar, atualizar, remover, checkout, recarregar }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de <CartProvider>');
  return ctx;
}
