import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

export default function ProductCard({ product }) {
  const inStock = product.stock_count > 0;

  return (
    <Link
      to={`/produto/${product.slug}`}
      className="group nyx-card rounded overflow-hidden block"
      data-testid={`product-card-${product.slug}`}
    >
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1664193585532-586acc2d3ae5?w=400'}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-transparent to-transparent opacity-80" />
        {inStock ? (
          <div className="absolute top-3 right-3 nyx-badge rounded px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest flex items-center gap-1">
            <Zap className="w-3 h-3" /> Entrega Imediata
          </div>
        ) : (
          <div className="absolute top-3 right-3 bg-red-900/50 text-red-300 border border-red-500/30 rounded px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest">
            Esgotado
          </div>
        )}
      </div>
      <div className="p-5">
        <p className="text-[10px] font-mono text-violet-400/60 uppercase tracking-widest mb-1.5">
          {product.category}
        </p>
        <h3 className="font-heading text-lg font-semibold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-xs text-gray-500">por</span>
            <p className="text-2xl font-heading font-bold text-white">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </p>
          </div>
          <div className="nyx-gradient-btn rounded px-4 py-2 text-xs font-bold uppercase tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity">
            Comprar
          </div>
        </div>
      </div>
    </Link>
  );
}
