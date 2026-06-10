import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protege rotas. `somenteAdmin` restringe ao papel admin.
 * Enquanto a sessao carrega, evita redirecionar prematuramente.
 */
export default function ProtectedRoute({ somenteAdmin = false }: { somenteAdmin?: boolean }) {
  const { usuario, carregando, isAdmin } = useAuth();

  if (carregando) {
    return <div className="p-8 text-center text-slate-500">Carregando...</div>;
  }
  if (!usuario) return <Navigate to="/login" replace />;
  if (somenteAdmin && !isAdmin) return <Navigate to="/" replace />;

  return <Outlet />;
}
