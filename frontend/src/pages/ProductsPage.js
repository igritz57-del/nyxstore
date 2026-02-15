import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { productsAPI, categoriesAPI } from '@/lib/api';
import { Search, Filter } from 'lucide-react';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const activeCategory = searchParams.get('category') || 'todos';

  useEffect(() => {
    categoriesAPI.list().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const cat = activeCategory === 'todos' ? undefined : activeCategory;
    productsAPI.list(cat)
      .then(r => setProducts(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCategory]);

  const filtered = search
    ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    : products;

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <Navbar />
      <div className="container mx-auto px-4 md:px-6 lg:px-8 pt-28 pb-20">
        {/* Header */}
        <div className="mb-12">
          <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">Catálogo</p>
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white uppercase tracking-tight" data-testid="products-title">
            Produtos
          </h1>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="nyx-input w-full pl-10 pr-4 py-3 rounded text-sm"
              data-testid="products-search"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Filter className="w-4 h-4 text-gray-600 shrink-0" />
            <button
              onClick={() => setSearchParams({})}
              className={`shrink-0 px-4 py-2 rounded text-xs font-mono uppercase tracking-widest transition-all ${
                activeCategory === 'todos'
                  ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                  : 'text-gray-500 border border-white/5 hover:border-white/15'
              }`}
              data-testid="filter-todos"
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSearchParams({ category: cat })}
                className={`shrink-0 px-4 py-2 rounded text-xs font-mono uppercase tracking-widest transition-all capitalize ${
                  activeCategory === cat
                    ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                    : 'text-gray-500 border border-white/5 hover:border-white/15'
                }`}
                data-testid={`filter-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="nyx-card rounded overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-white/5" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-white/5 rounded w-1/3" />
                  <div className="h-5 bg-white/5 rounded w-2/3" />
                  <div className="h-7 bg-white/5 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">Nenhum produto encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-stagger" data-testid="products-grid">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
