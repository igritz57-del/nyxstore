import { Link } from 'react-router-dom';
import { ShoppingBag, Shield, Zap, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#080810] border-t border-white/5 pt-16 pb-8" data-testid="footer">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-violet-600 to-violet-400 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <span className="font-heading text-lg font-bold text-white tracking-wider uppercase">
                Nyx <span className="text-violet-400">Store</span>
              </span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Os melhores produtos digitais com entrega instantânea e pagamento via Pix.
            </p>
          </div>
          <div>
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-widest mb-4">Navegação</h4>
            <div className="space-y-2">
              <Link to="/" className="block text-gray-500 hover:text-violet-400 transition-colors text-sm">Início</Link>
              <Link to="/produtos" className="block text-gray-500 hover:text-violet-400 transition-colors text-sm">Produtos</Link>
              <Link to="/login" className="block text-gray-500 hover:text-violet-400 transition-colors text-sm">Minha Conta</Link>
            </div>
          </div>
          <div>
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-widest mb-4">Segurança</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Zap className="w-3.5 h-3.5 text-violet-400" /> Entrega Instantânea
              </div>
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Shield className="w-3.5 h-3.5 text-violet-400" /> 100% Seguro
              </div>
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Mail className="w-3.5 h-3.5 text-violet-400" /> Suporte por Email
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-widest mb-4">Legal</h4>
            <div className="space-y-2">
              <span className="block text-gray-500 text-sm cursor-pointer hover:text-violet-400 transition-colors">Termos de Uso</span>
              <span className="block text-gray-500 text-sm cursor-pointer hover:text-violet-400 transition-colors">Política de Privacidade</span>
              <span className="block text-gray-500 text-sm cursor-pointer hover:text-violet-400 transition-colors">Política de Reembolso</span>
            </div>
          </div>
        </div>
        <div className="border-t border-white/5 pt-6 text-center">
          <p className="text-gray-600 text-xs tracking-wider">
            &copy; {new Date().getFullYear()} Nyx Store. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
