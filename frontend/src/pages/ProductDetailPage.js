import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { productsAPI } from '@/lib/api';
import { Zap, Shield, ArrowLeft, Package, ChevronRight, CheckCircle2 } from 'lucide-react';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsAPI.get(slug)
      .then(r => setProduct(r.data))
      .catch(() => navigate('/produtos'))
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  const inStock = product.stock_count > 0;

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <Navbar />
      <div className="container mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-20">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-600 mb-8 font-mono">
          <Link to="/" className="hover:text-violet-400 transition-colors">Início</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/produtos" className="hover:text-violet-400 transition-colors">Produtos</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-400">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded border border-white/5">
              <img
                src={product.image_url || 'https://images.unsplash.com/photo-1664193585532-586acc2d3ae5?w=800'}
                alt={product.name}
                className="w-full aspect-square object-cover"
                data-testid="product-image"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F]/50 to-transparent" />
              {inStock && (
                <div className="absolute top-4 left-4 nyx-badge rounded px-3 py-1.5 text-xs font-mono uppercase tracking-widest flex items-center gap-1.5 animate-pulse-glow">
                  <Zap className="w-3 h-3" /> Entrega Imediata
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div>
            <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">
              {product.category}
            </p>
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-white uppercase tracking-tight mb-6" data-testid="product-name">
              {product.name}
            </h1>
            <p className="text-gray-400 text-base leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Price */}
            <div className="nyx-card rounded p-6 mb-8">
              <div className="flex items-end gap-3 mb-4">
                <span className="text-xs text-gray-600 font-mono">VALOR</span>
              </div>
              <p className="font-heading text-5xl font-bold text-white" data-testid="product-price">
                R$ {product.price.toFixed(2).replace('.', ',')}
              </p>
              <p className="text-xs text-gray-500 mt-2">via Pix - pagamento instantâneo</p>
            </div>

            {/* Buy Button */}
            {inStock ? (
              <Link
                to={`/checkout/${product.id}`}
                className="nyx-gradient-btn rounded w-full py-5 text-white font-bold uppercase tracking-widest text-base flex items-center justify-center gap-3 mb-8 block text-center"
                data-testid="buy-button"
              >
                Comprar Agora <ArrowLeft className="w-5 h-5 rotate-180" />
              </Link>
            ) : (
              <button
                disabled
                className="w-full py-5 rounded bg-gray-800 text-gray-500 font-bold uppercase tracking-widest text-base cursor-not-allowed mb-8"
                data-testid="sold-out-button"
              >
                Esgotado
              </button>
            )}

            {/* Info Sections */}
            <div className="space-y-6">
              <div className="border-l-2 border-violet-500 pl-5 py-1">
                <h3 className="font-heading text-lg font-semibold text-white mb-2 flex items-center gap-2">
                  <Package className="w-4 h-4 text-violet-400" /> O que você recebe
                </h3>
                <p className="text-gray-500 text-sm">
                  Código/chave digital enviado instantaneamente após confirmação do pagamento via Pix.
                </p>
              </div>
              <div className="border-l-2 border-violet-500 pl-5 py-1">
                <h3 className="font-heading text-lg font-semibold text-white mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-400" /> Como funciona
                </h3>
                <ul className="space-y-1.5 text-gray-500 text-sm">
                  <li>1. Clique em "Comprar Agora"</li>
                  <li>2. Preencha seus dados</li>
                  <li>3. Escaneie o QR Code Pix</li>
                  <li>4. Receba seu produto instantaneamente</li>
                </ul>
              </div>
              <div className="border-l-2 border-violet-500 pl-5 py-1">
                <h3 className="font-heading text-lg font-semibold text-white mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-violet-400" /> Segurança
                </h3>
                <p className="text-gray-500 text-sm">
                  Pagamento processado pelo Mercado Pago. Seus dados estão 100% seguros.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
