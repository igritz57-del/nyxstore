import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { productsAPI, ordersAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Lock, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '' });

  useEffect(() => {
    productsAPI.get(productId)
      .then(r => setProduct(r.data))
      .catch(() => navigate('/produtos'))
      .finally(() => setLoading(false));
  }, [productId, navigate]);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '' });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Preencha todos os campos');
      return;
    }
    setSubmitting(true);
    try {
      const res = await ordersAPI.create({
        product_id: product.id,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      navigate(`/pagamento/${res.data.order.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao criar pedido');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <Navbar />
      <div className="container mx-auto px-4 md:px-6 max-w-2xl pt-28 pb-20">
        <div className="text-center mb-10">
          <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">Checkout</p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-white uppercase tracking-tight" data-testid="checkout-title">
            Finalizar Compra
          </h1>
        </div>

        {/* Order Summary */}
        <div className="nyx-card rounded p-6 mb-8" data-testid="order-summary">
          <div className="flex gap-4">
            <img
              src={product.image_url || 'https://images.unsplash.com/photo-1664193585532-586acc2d3ae5?w=200'}
              alt={product.name}
              className="w-20 h-20 rounded object-cover border border-white/5"
            />
            <div className="flex-1">
              <p className="font-mono text-[10px] text-violet-400/60 uppercase tracking-widest">{product.category}</p>
              <h3 className="font-heading text-lg font-semibold text-white">{product.name}</h3>
              <p className="font-heading text-2xl font-bold text-white mt-1">
                R$ {product.price.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className="space-y-6" data-testid="checkout-form">
          <div>
            <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Seu Nome</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Digite seu nome completo"
              className="nyx-input w-full px-4 py-3 rounded text-sm"
              required
              data-testid="checkout-name"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Seu Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="seu@email.com"
              className="nyx-input w-full px-4 py-3 rounded text-sm"
              required
              data-testid="checkout-email"
            />
            <p className="text-[10px] text-gray-600 mt-1.5">O produto será enviado para este email</p>
          </div>

          {/* Payment Method */}
          <div className="nyx-card rounded p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded bg-violet-600/15 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <p className="text-white text-sm font-medium">Pagamento via Pix</p>
                <p className="text-gray-600 text-xs">Processado pelo Mercado Pago</p>
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between py-4 border-t border-white/5">
            <span className="text-gray-400 text-sm">Total</span>
            <span className="font-heading text-3xl font-bold text-white">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="nyx-gradient-btn rounded w-full py-5 text-white font-bold uppercase tracking-widest text-base flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="checkout-submit"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Lock className="w-4 h-4" /> Pagar Agora
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-gray-600 text-xs">
            <Lock className="w-3 h-3" />
            <span>Pagamento 100% seguro</span>
          </div>
        </form>
      </div>
    </div>
  );
}
