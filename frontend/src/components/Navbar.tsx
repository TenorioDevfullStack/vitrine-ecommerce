import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { usuario, isAdmin, logout } = useAuth();
  const { quantidadeItens } = useCart();
  const navigate = useNavigate();

  function sair() {
    logout();
    navigate('/');
  }

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-slate-900">
          Vitrine<span className="text-emerald-600">.</span>
        </Link>

        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-slate-600 hover:text-slate-900">
            Catalogo
          </Link>

          {isAdmin && (
            <Link to="/admin" className="text-slate-600 hover:text-slate-900">
              Admin
            </Link>
          )}

          {usuario && (
            <Link to="/pedidos" className="text-slate-600 hover:text-slate-900">
              Pedidos
            </Link>
          )}

          <Link to="/carrinho" className="relative text-slate-600 hover:text-slate-900">
            Carrinho
            {quantidadeItens > 0 && (
              <span className="absolute -right-3 -top-2 rounded-full bg-emerald-600 px-1.5 text-xs text-white">
                {quantidadeItens}
              </span>
            )}
          </Link>

          {usuario ? (
            <button onClick={sair} className="rounded bg-slate-100 px-3 py-1 hover:bg-slate-200">
              Sair ({usuario.nome})
            </button>
          ) : (
            <Link to="/login" className="rounded bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-700">
              Entrar
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
