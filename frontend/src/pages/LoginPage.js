import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { ShoppingBag, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        if (!form.name.trim()) { toast.error('Preencha o nome'); setLoading(false); return; }
        const user = await register(form.name, form.email, form.password);
        toast.success(`Bem-vindo, ${user.name}!`);
      } else {
        const user = await login(form.email, form.password);
        toast.success(`Bem-vindo de volta, ${user.name}!`);
      }
      navigate(form.email === 'igornarita@gmail.com' ? '/admin' : '/meus-pedidos');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro na autenticação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded bg-gradient-to-br from-violet-600 to-violet-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading text-2xl font-bold text-white tracking-wider uppercase">
              Nyx <span className="text-violet-400">Store</span>
            </span>
          </Link>
          <h1 className="font-heading text-3xl font-bold text-white uppercase tracking-tight" data-testid="login-title">
            {isRegister ? 'Criar Conta' : 'Entrar'}
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            {isRegister ? 'Crie sua conta para acompanhar seus pedidos' : 'Acesse sua conta para ver seus pedidos'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" data-testid="login-form">
          {isRegister && (
            <div>
              <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Nome</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Seu nome"
                className="nyx-input w-full px-4 py-3 rounded text-sm"
                data-testid="register-name"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="seu@email.com"
              className="nyx-input w-full px-4 py-3 rounded text-sm"
              required
              data-testid="login-email"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Senha</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Sua senha"
                className="nyx-input w-full px-4 py-3 pr-10 rounded text-sm"
                required
                data-testid="login-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="nyx-gradient-btn rounded w-full py-4 text-white font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            data-testid="login-submit"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              isRegister ? 'Criar Conta' : 'Entrar'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-gray-500 text-sm hover:text-violet-400 transition-colors"
            data-testid="toggle-auth-mode"
          >
            {isRegister ? 'Já tem conta? Entrar' : 'Não tem conta? Criar conta'}
          </button>
        </div>

        <div className="mt-8 text-center">
          <Link to="/" className="text-gray-600 text-xs hover:text-white transition-colors">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
