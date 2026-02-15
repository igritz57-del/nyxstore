import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { productsAPI, categoriesAPI } from '@/lib/api';
import { Zap, Shield, CreditCard, ArrowRight, ChevronRight } from 'lucide-react';

const HERO_BG = 'https://images.unsplash.com/photo-1728330458318-70438beffc44?w=1600&q=80';

export default function LandingPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    productsAPI.list().then(r => setProducts(r.data)).catch(() => {});
    categoriesAPI.list().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const featured = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center overflow-hidden noise-overlay" data-testid="hero-section">
        <div className="absolute inset-0">
          <img src={HERO_BG} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0F]/60 via-[#0B0B0F]/80 to-[#0B0B0F]" />
        </div>
        <div className="relative z-10 container mx-auto px-4 md:px-6 lg:px-8 pt-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 nyx-badge rounded-full px-4 py-1.5 text-xs font-mono uppercase tracking-widest mb-8">
              <Zap className="w-3 h-3" /> Entrega Instantânea
            </div>
            <h1 className="font-heading text-5xl md:text-7xl font-bold tracking-tight uppercase leading-none mb-6 nyx-text-gradient" data-testid="hero-title">
              Os Melhores Produtos Digitais
            </h1>
            <p className="text-gray-400 text-lg md:text-xl leading-relaxed mb-10 max-w-xl">
              Chaves, licenças, gift cards e muito mais. Pague via Pix e receba seu produto em segundos.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/produtos"
                className="nyx-gradient-btn rounded px-8 py-4 text-white font-bold uppercase tracking-widest text-sm inline-flex items-center gap-2"
                data-testid="hero-cta"
              >
                Ver Produtos <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#como-funciona"
                className="border border-white/15 bg-transparent text-white px-6 py-4 rounded font-medium uppercase tracking-wider text-sm hover:border-white/30 hover:bg-white/5 transition-all inline-flex items-center gap-2"
              >
                Como Funciona
              </a>
            </div>
          </div>
        </div>
        {/* Decorative line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="py-24 md:py-32 relative" data-testid="categories-section">
          <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">Explore</p>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-white uppercase tracking-tight mb-12">
              Categorias
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-stagger">
              {categories.map(cat => (
                <Link
                  key={cat}
                  to={`/produtos?category=${cat}`}
                  className="nyx-card rounded p-6 text-center group"
                  data-testid={`category-${cat}`}
                >
                  <p className="font-heading text-lg font-semibold text-white capitalize group-hover:text-violet-400 transition-colors">
                    {cat}
                  </p>
                  <ChevronRight className="w-4 h-4 text-gray-600 mx-auto mt-2 group-hover:text-violet-400 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED PRODUCTS */}
      <section className="py-24 md:py-32 relative" data-testid="featured-section">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">Destaques</p>
              <h2 className="font-heading text-3xl md:text-5xl font-bold text-white uppercase tracking-tight">
                Produtos em Destaque
              </h2>
            </div>
            <Link
              to="/produtos"
              className="hidden md:flex items-center gap-2 text-violet-400 hover:text-violet-300 text-sm font-medium uppercase tracking-wider transition-colors"
            >
              Ver Todos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-stagger">
            {featured.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <Link
            to="/produtos"
            className="md:hidden mt-8 flex items-center justify-center gap-2 text-violet-400 text-sm font-medium uppercase tracking-wider"
          >
            Ver Todos <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="como-funciona" className="py-24 md:py-32 relative" data-testid="how-it-works-section">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/20 to-transparent" />
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-3">Simples & Rápido</p>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-white uppercase tracking-tight">
              Como Funciona
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-stagger">
            {[
              { icon: CreditCard, step: '01', title: 'Escolha seu Produto', desc: 'Navegue por nossa seleção de produtos digitais premium.' },
              { icon: Zap, step: '02', title: 'Pague via Pix', desc: 'Escaneie o QR Code e pague instantaneamente com Pix.' },
              { icon: Shield, step: '03', title: 'Receba na Hora', desc: 'Seu produto digital é entregue automaticamente em segundos.' },
            ].map((item) => (
              <div key={item.step} className="relative bg-white/5 backdrop-blur-sm border border-white/10 p-8 hover:bg-white/10 transition-colors rounded group">
                <span className="font-mono text-5xl font-bold text-violet-600/10 absolute top-4 right-6">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded bg-violet-600/15 flex items-center justify-center mb-5">
                  <item.icon className="w-5 h-5 text-violet-400" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS BANNER */}
      <section className="py-16 relative">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="nyx-card rounded-lg p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 border-violet-500/20">
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 w-full">
              {[
                { icon: Zap, text: 'Entrega Instantânea' },
                { icon: Shield, text: '100% Seguro' },
                { icon: CreditCard, text: 'Pagamento via Pix' },
              ].map((b) => (
                <div key={b.text} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-violet-600/15 flex items-center justify-center">
                    <b.icon className="w-5 h-5 text-violet-400" />
                  </div>
                  <span className="text-white font-medium text-sm">{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
