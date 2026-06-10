import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Admin from './pages/Admin';
import Carrinho from './pages/Carrinho';
import Catalogo from './pages/Catalogo';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import MeusPedidos from './pages/MeusPedidos';
import Produto from './pages/Produto';
import Registro from './pages/Registro';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-6">
            <Routes>
              <Route path="/" element={<Catalogo />} />
              <Route path="/produto/:id" element={<Produto />} />
              <Route path="/carrinho" element={<Carrinho />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />

              {/* Rotas que exigem autenticacao */}
              <Route element={<ProtectedRoute />}>
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/pedidos" element={<MeusPedidos />} />
              </Route>

              {/* Rotas exclusivas de admin */}
              <Route element={<ProtectedRoute somenteAdmin />}>
                <Route path="/admin" element={<Admin />} />
              </Route>

              <Route path="*" element={<p className="text-slate-500">Pagina nao encontrada.</p>} />
            </Routes>
          </main>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
