import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { Clock, CheckCircle2, Package, AlertCircle, Filter } from 'lucide-react';

const STATUS_MAP = {
  pending: { label: 'Pendente', icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  paid: { label: 'Pago', icon: CheckCircle2, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  delivered: { label: 'Entregue', icon: Package, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
  out_of_stock: { label: 'Esgotado', icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('todos');

  useEffect(() => {
    setLoading(true);
    adminAPI.orders(filter === 'todos' ? undefined : filter)
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-2">Gerenciar</p>
            <h1 className="font-heading text-3xl font-bold text-white uppercase tracking-tight" data-testid="admin-orders-title">
              Pedidos
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-600" />
            {['todos', 'pending', 'paid', 'delivered'].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-widest transition-all ${
                  filter === s
                    ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                    : 'text-gray-500 border border-white/5 hover:border-white/15'
                }`}
                data-testid={`order-filter-${s}`}
              >
                {s === 'todos' ? 'Todos' : STATUS_MAP[s]?.label || s}
              </button>
            ))}
          </div>
        </div>

        <div className="nyx-card rounded overflow-hidden" data-testid="orders-table">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Pedido</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Produto</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Cliente</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Valor</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Data</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-500">Carregando...</td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-500">Nenhum pedido</td></tr>
                ) : orders.map(order => {
                  const st = STATUS_MAP[order.status] || STATUS_MAP.pending;
                  const StatusIcon = st.icon;
                  return (
                    <tr key={order.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3">
                        <span className="text-gray-400 text-xs font-mono">{order.id.slice(0, 8)}...</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-white text-sm">{order.product_name || '-'}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div>
                          <p className="text-white text-sm">{order.name}</p>
                          <p className="text-gray-600 text-xs">{order.email}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-white text-sm font-heading font-bold">R$ {(order.amount || 0).toFixed(2).replace('.', ',')}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs ${st.bg} ${st.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {st.label}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-gray-500 text-xs font-mono">
                          {new Date(order.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
