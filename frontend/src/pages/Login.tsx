import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await login(email, senha);
      navigate('/');
    } catch (err) {
      setErro(getApiErrorMessage(err, 'Falha ao entrar'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm rounded-lg border bg-white p-6">
      <h1 className="mb-4 text-2xl font-bold">Entrar</h1>
      {erro && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-600">{erro}</p>}
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input
          type="email" placeholder="Email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className="rounded border px-3 py-2"
        />
        <input
          type="password" placeholder="Senha" required value={senha}
          onChange={(e) => setSenha(e.target.value)} className="rounded border px-3 py-2"
        />
        <button
          disabled={enviando}
          className="rounded bg-emerald-600 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Nao tem conta?{' '}
        <Link to="/registro" className="text-emerald-600 hover:underline">
          Cadastre-se
        </Link>
      </p>
    </div>
  );
}
