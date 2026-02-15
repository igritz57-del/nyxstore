import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/lib/auth';
import { ordersAPI } from '@/lib/api';
import { Package, Clock, CheckCircle2, AlertCircle, Eye } from 'lucide-react';

const STATUS_MAP = {
  pending: { label: 'Pendente', icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  paid: { label: 'Pago', icon: CheckCircle2, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  delivered: { label: 'Entregue', icon: Package, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
  out_of_stock: { label: 'Esgotado', icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
};

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    ordersAPI.myOrders()
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0B0B0F]">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-gray-400 mb-4">Faça login para ver seus pedidos</p>
            <Link to="/login" className="nyx-gradient-btn rounded px-6 py-3 text-white text-sm font-bold uppercase tracking-wider inline-block" data-testid="login-redirect">
              Fazer Login
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <Navbar />
      <div className="container mx-auto px-4 md:px-6 lg:px-8 pt-28 pb-20">
        <div className="mb-10">
          <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">Histórico</p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-white uppercase tracking-tight" data-testid="my-orders-title">
            Meus Pedidos
          </h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="nyx-card rounded p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-16 h-16 bg-white/5 rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-white/5 rounded w-1/3" />
                    <div className="h-3 bg-white/5 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">Nenhum pedido encontrado</p>
            <Link to="/produtos" className="text-violet-400 text-sm mt-2 inline-block hover:text-violet-300">
              Explorar produtos
            </Link>
          </div>
        ) : (
          <div className="space-y-4" data-testid="orders-list">
            {orders.map(order => {
              const st = STATUS_MAP[order.status] || STATUS_MAP.pending;
              const StatusIcon = st.icon;
              return (
                <Link
                  key={order.id}
                  to={`/pagamento/${order.id}`}
                  className="nyx-card rounded p-5 flex items-center gap-4 group block"
                  data-testid={`order-${order.id}`}
                >
                  <div className={`w-10 h-10 rounded flex items-center justify-center border ${st.bg}`}>
                    <StatusIcon className={`w-5 h-5 ${st.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{order.product_name || 'Produto'}</p>
                    <p className="text-gray-600 text-xs font-mono mt-0.5">
                      {new Date(order.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-lg font-bold text-white">
                      R$ {(order.amount || 0).toFixed(2).replace('.', ',')}
                    </p>
                    <span className={`text-xs font-mono uppercase tracking-widest ${st.color}`}>
                      {st.label}
                    </span>
                  </div>
                  <Eye className="w-4 h-4 text-gray-700 group-hover:text-violet-400 transition-colors shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
