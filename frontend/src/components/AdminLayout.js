import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { LayoutDashboard, Package, ClipboardList, LogOut, ChevronLeft, ShoppingBag } from 'lucide-react';

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Acesso restrito a administradores</p>
          <Link to="/login" className="nyx-gradient-btn rounded px-6 py-3 text-white text-sm font-bold uppercase tracking-wider inline-block">
            Fazer Login
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/produtos', icon: Package, label: 'Produtos' },
    { path: '/admin/pedidos', icon: ClipboardList, label: 'Pedidos' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0F] grid grid-cols-1 lg:grid-cols-[260px_1fr]" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className="bg-[#080810] border-r border-white/5 p-6 hidden lg:block">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-violet-600 to-violet-400 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-white" />
          </div>
          <span className="font-heading text-lg font-bold text-white tracking-wider uppercase">
            Nyx <span className="text-violet-400">Admin</span>
          </span>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`admin-nav-${item.label.toLowerCase()}`}
                className={`flex items-center gap-3 px-4 py-3 rounded text-sm font-medium transition-all ${
                  active
                    ? 'bg-violet-600/15 text-violet-400 border-l-2 border-violet-500'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-10 pt-6 border-t border-white/5 space-y-2">
          <Link to="/" className="flex items-center gap-2 text-gray-600 hover:text-white text-sm transition-colors px-4 py-2">
            <ChevronLeft className="w-4 h-4" /> Voltar à Loja
          </Link>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-2 text-gray-600 hover:text-red-400 text-sm transition-colors px-4 py-2 w-full"
            data-testid="admin-logout"
          >
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden nyx-glass fixed top-0 left-0 right-0 z-50 px-4 py-3 flex items-center justify-between">
        <span className="font-heading text-sm font-bold text-white uppercase tracking-wider">Nyx Admin</span>
        <div className="flex gap-2">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className={`p-2 rounded ${location.pathname === item.path ? 'bg-violet-600/20 text-violet-400' : 'text-gray-500'}`}>
              <item.icon className="w-4 h-4" />
            </Link>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="p-6 lg:p-10 pt-20 lg:pt-10 overflow-auto">
        {children}
      </main>
    </div>
  );
}
