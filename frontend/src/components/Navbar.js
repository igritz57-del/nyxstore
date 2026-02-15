import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { ShoppingBag, User, LogOut, Menu, X, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="nyx-glass fixed top-0 left-0 right-0 z-50" data-testid="navbar">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group" data-testid="nav-logo">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-violet-600 to-violet-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-white tracking-wider uppercase">
              Nyx <span className="text-violet-400">Store</span>
            </span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/produtos" className="text-gray-400 hover:text-white transition-colors text-sm font-medium uppercase tracking-wider" data-testid="nav-products">
              Produtos
            </Link>
            {user ? (
              <div className="flex items-center gap-4">
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-violet-400 hover:text-violet-300 transition-colors text-sm font-medium uppercase tracking-wider flex items-center gap-1" data-testid="nav-admin">
                    <LayoutDashboard className="w-4 h-4" /> Admin
                  </Link>
                )}
                <Link to="/meus-pedidos" className="text-gray-400 hover:text-white transition-colors text-sm font-medium uppercase tracking-wider" data-testid="nav-orders">
                  Meus Pedidos
                </Link>
                <button onClick={handleLogout} className="text-gray-500 hover:text-white transition-colors" data-testid="nav-logout">
                  <LogOut className="w-4 h-4" />
                </button>
                <span className="text-xs text-gray-500">{user.name}</span>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-medium uppercase tracking-wider" data-testid="nav-login">
                <User className="w-4 h-4" /> Entrar
              </Link>
            )}
          </div>

          {/* Mobile */}
          <button className="md:hidden text-gray-400" onClick={() => setOpen(!open)} data-testid="nav-mobile-toggle">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden py-4 border-t border-white/5 space-y-3">
            <Link to="/produtos" onClick={() => setOpen(false)} className="block text-gray-400 hover:text-white text-sm uppercase tracking-wider py-2">Produtos</Link>
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setOpen(false)} className="block text-violet-400 text-sm uppercase tracking-wider py-2">Admin</Link>
                )}
                <Link to="/meus-pedidos" onClick={() => setOpen(false)} className="block text-gray-400 hover:text-white text-sm uppercase tracking-wider py-2">Meus Pedidos</Link>
                <button onClick={() => { handleLogout(); setOpen(false); }} className="block text-gray-500 text-sm uppercase tracking-wider py-2">Sair</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="block text-gray-400 hover:text-white text-sm uppercase tracking-wider py-2">Entrar</Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
