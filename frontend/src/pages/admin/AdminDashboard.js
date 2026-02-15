import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { DollarSign, ShoppingBag, Package, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.dashboard()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div>
        <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-2">Visão Geral</p>
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-white uppercase tracking-tight mb-8" data-testid="admin-dashboard-title">
          Dashboard
        </h1>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => (
              <div key={i} className="nyx-card rounded p-5 animate-pulse">
                <div className="h-4 bg-white/5 rounded w-1/2 mb-3" />
                <div className="h-8 bg-white/5 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : stats && (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {[
                { label: 'Receita Total', value: `R$ ${stats.total_revenue.toFixed(2).replace('.', ',')}`, icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
                { label: 'Total de Pedidos', value: stats.total_orders, icon: ShoppingBag, color: 'text-violet-400', bg: 'bg-violet-500/10' },
                { label: 'Produtos Ativos', value: stats.total_products, icon: Package, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Pedidos Hoje', value: stats.orders_today, icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
              ].map(card => (
                <div key={card.label} className="nyx-card rounded p-5" data-testid={`stat-${card.label.toLowerCase().replace(/ /g, '-')}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-500 text-xs font-mono uppercase tracking-widest">{card.label}</span>
                    <div className={`w-8 h-8 rounded flex items-center justify-center ${card.bg}`}>
                      <card.icon className={`w-4 h-4 ${card.color}`} />
                    </div>
                  </div>
                  <p className="font-heading text-2xl font-bold text-white">{card.value}</p>
                </div>
              ))}
            </div>

            {/* Sales Chart */}
            <div className="nyx-card rounded p-6 mb-10" data-testid="sales-chart">
              <h3 className="font-heading text-lg font-semibold text-white mb-6">Vendas - Últimos 7 dias</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.sales_by_day}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#52525B" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#52525B" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                    <Tooltip
                      contentStyle={{ background: '#16161E', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '4px', color: '#fff', fontSize: '12px' }}
                      formatter={(value) => [`R$ ${Number(value).toFixed(2).replace('.', ',')}`, 'Receita']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#7C3AED" strokeWidth={2} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Products */}
            <div className="nyx-card rounded p-6" data-testid="top-products">
              <h3 className="font-heading text-lg font-semibold text-white mb-6">Produtos Mais Vendidos</h3>
              {stats.top_products.length === 0 ? (
                <p className="text-gray-500 text-sm">Nenhuma venda registrada ainda</p>
              ) : (
                <div className="space-y-3">
                  {stats.top_products.map((p, i) => (
                    <div key={i} className="flex items-center gap-4 py-2 border-b border-white/5 last:border-0">
                      <span className="font-mono text-xs text-gray-600 w-6">#{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{p.name}</p>
                      </div>
                      <span className="text-gray-400 text-xs font-mono">{p.sales} vendas</span>
                      <span className="text-white text-sm font-heading font-bold">
                        R$ {p.revenue.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
