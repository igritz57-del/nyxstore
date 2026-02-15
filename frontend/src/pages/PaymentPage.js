import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersAPI, paymentsAPI } from '@/lib/api';
import { Zap, Copy, CheckCircle2, Clock, Package, ArrowRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function PaymentPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await ordersAPI.get(orderId);
      setOrder(res.data);
    } catch {
      toast.error('Erro ao carregar pedido');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Poll for payment status
  useEffect(() => {
    if (!order || order.status === 'delivered' || order.status === 'paid') return;
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [order, fetchOrder]);

  const handleCopyPix = () => {
    const code = order?.payment?.pix_copy_paste || order?.payment?.pix_qr_code || '';
    navigator.clipboard.writeText(code).then(() => toast.success('Código Pix copiado!'));
  };

  const handleSimulate = async () => {
    if (!order?.payment?.id) return;
    setSimulating(true);
    try {
      await paymentsAPI.simulateApproval(order.payment.id);
      toast.success('Pagamento aprovado!');
      setTimeout(fetchOrder, 1000);
    } catch {
      toast.error('Erro ao simular pagamento');
    } finally {
      setSimulating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  const isDelivered = order.status === 'delivered';
  const isPaid = order.status === 'paid';
  const isPending = order.status === 'pending';

  return (
    <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {/* Delivered State */}
        {isDelivered && (
          <div className="text-center animate-fade-in-up" data-testid="delivery-success">
            <div className="w-20 h-20 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-400" />
            </div>
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-white uppercase tracking-tight mb-3">
              Entrega Concluída!
            </h1>
            <p className="text-gray-400 mb-8">
              Seu produto digital foi entregue com sucesso.
            </p>
            <div className="nyx-card rounded p-6 mb-8 text-left border-green-500/20">
              <p className="font-mono text-xs text-green-400/70 uppercase tracking-widest mb-3">Seu Produto Digital</p>
              <div className="bg-[#0B0B0F] rounded p-4 border border-white/5">
                <p className="font-mono text-sm text-white break-all" data-testid="delivered-content">
                  {order.delivered_content}
                </p>
              </div>
              <button
                onClick={() => { navigator.clipboard.writeText(order.delivered_content); toast.success('Copiado!'); }}
                className="mt-3 flex items-center gap-2 text-violet-400 text-xs font-mono uppercase tracking-widest hover:text-violet-300 transition-colors"
                data-testid="copy-delivered-content"
              >
                <Copy className="w-3 h-3" /> Copiar Código
              </button>
            </div>
            <p className="text-gray-600 text-xs mb-6">
              Também enviamos para: {order.email}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/produtos" className="nyx-gradient-btn rounded px-6 py-3 text-white text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 flex-1">
                Continuar Comprando <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/" className="border border-white/10 rounded px-6 py-3 text-white text-sm font-medium uppercase tracking-wider text-center flex-1 hover:bg-white/5 transition-colors">
                Voltar ao Início
              </Link>
            </div>
          </div>
        )}

        {/* Paid State - Waiting delivery */}
        {isPaid && (
          <div className="text-center animate-fade-in-up" data-testid="payment-approved">
            <div className="w-20 h-20 rounded-full bg-violet-500/15 border border-violet-500/30 flex items-center justify-center mx-auto mb-6">
              <Package className="w-10 h-10 text-violet-400 animate-float" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-white uppercase mb-3">Pagamento Aprovado!</h1>
            <p className="text-gray-400 mb-4">Processando a entrega do seu produto...</p>
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        )}

        {/* Pending State - Show QR Code */}
        {isPending && (
          <div className="text-center" data-testid="payment-pending">
            <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mx-auto mb-6">
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-white uppercase mb-2">
              Aguardando Pagamento
            </h1>
            <p className="text-gray-400 text-sm mb-8">
              Escaneie o QR Code abaixo com o app do seu banco
            </p>

            {/* QR Code */}
            {order.payment?.pix_qr_base64 && (
              <div className="nyx-card rounded p-6 inline-block mb-6 relative overflow-hidden" data-testid="qr-code-container">
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-violet-500/50 to-transparent animate-scan-line" />
                </div>
                <img
                  src={order.payment.pix_qr_base64}
                  alt="QR Code Pix"
                  className="w-56 h-56 mx-auto rounded"
                  data-testid="qr-code-image"
                />
              </div>
            )}

            {/* Copy Pix */}
            <button
              onClick={handleCopyPix}
              className="flex items-center gap-2 mx-auto text-violet-400 text-sm font-mono uppercase tracking-widest hover:text-violet-300 transition-colors mb-8"
              data-testid="copy-pix-code"
            >
              <Copy className="w-4 h-4" /> Copiar Código Pix
            </button>

            {/* Order Info */}
            <div className="nyx-card rounded p-5 text-left mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-500 text-xs">Produto</span>
                <span className="text-white text-sm font-medium">{order.product_name}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-500 text-xs">Valor</span>
                <span className="font-heading text-xl font-bold text-white">
                  R$ {(order.amount || 0).toFixed(2).replace('.', ',')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-xs">Email</span>
                <span className="text-gray-400 text-sm">{order.email}</span>
              </div>
            </div>

            {/* Simulate Payment (Dev mode) */}
            <button
              onClick={handleSimulate}
              disabled={simulating}
              className="w-full border border-green-500/30 bg-green-500/10 text-green-400 rounded py-3 text-sm font-bold uppercase tracking-wider hover:bg-green-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              data-testid="simulate-payment"
            >
              {simulating ? (
                <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Zap className="w-4 h-4" /> Simular Pagamento Aprovado
                </>
              )}
            </button>
            <p className="text-gray-600 text-[10px] mt-2 flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3" /> Modo demonstração - Em produção o pagamento é confirmado automaticamente
            </p>
          </div>
        )}

        {/* Out of stock */}
        {order.status === 'out_of_stock' && (
          <div className="text-center" data-testid="out-of-stock">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-white uppercase mb-2">Produto Esgotado</h1>
            <p className="text-gray-400 mb-6">Infelizmente o estoque acabou. Seu pagamento será reembolsado.</p>
            <Link to="/produtos" className="nyx-gradient-btn rounded px-6 py-3 text-white text-sm font-bold uppercase tracking-wider inline-block">
              Ver Outros Produtos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
