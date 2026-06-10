import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/endpoints';
import { getAuthToken, setAuthToken } from '../api/client';
import { Usuario } from '../api/types';

interface AuthContextValue {
  usuario: Usuario | null;
  carregando: boolean;
  login: (email: string, senha: string) => Promise<void>;
  register: (nome: string, email: string, senha: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Restaura a sessao a partir do token salvo.
  useEffect(() => {
    if (!getAuthToken()) {
      setCarregando(false);
      return;
    }
    authApi
      .me()
      .then(setUsuario)
      .catch(() => setAuthToken(null))
      .finally(() => setCarregando(false));
  }, []);

  async function login(email: string, senha: string) {
    const { token, usuario } = await authApi.login({ email, senha });
    setAuthToken(token);
    setUsuario(usuario);
  }

  async function register(nome: string, email: string, senha: string) {
    const { token, usuario } = await authApi.register({ nome, email, senha });
    setAuthToken(token);
    setUsuario(usuario);
  }

  function logout() {
    setAuthToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{ usuario, carregando, login, register, logout, isAdmin: usuario?.role === 'admin' }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
