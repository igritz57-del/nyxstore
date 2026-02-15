import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { Plus, ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminStock() {
  const { productId } = useParams();
  const [stock, setStock] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bulkCodes, setBulkCodes] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [stockRes, productsRes] = await Promise.all([
        adminAPI.getStock(productId),
        adminAPI.products(),
      ]);
      setStock(stockRes.data);
      const found = productsRes.data.find(p => p.id === productId);
      setProduct(found);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [productId]);

  const handleAddStock = async (e) => {
    e.preventDefault();
    const codes = bulkCodes.split('\n').map(c => c.trim()).filter(Boolean);
    if (codes.length === 0) { toast.error('Insira pelo menos um código'); return; }
    setAdding(true);
    try {
      const res = await adminAPI.addStock({ product_id: productId, codes });
      toast.success(`${res.data.count} itens adicionados`);
      setBulkCodes('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao adicionar estoque');
    } finally {
      setAdding(false);
    }
  };

  const available = stock.filter(s => !s.delivered).length;
  const delivered = stock.filter(s => s.delivered).length;

  return (
    <AdminLayout>
      <div>
        <Link to="/admin/produtos" className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Voltar aos Produtos
        </Link>

        <div className="mb-8">
          <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-2">Estoque Digital</p>
          <h1 className="font-heading text-3xl font-bold text-white uppercase tracking-tight" data-testid="admin-stock-title">
            {product?.name || 'Carregando...'}
          </h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="nyx-card rounded p-5">
            <span className="text-gray-500 text-xs font-mono uppercase tracking-widest">Disponível</span>
            <p className="font-heading text-3xl font-bold text-green-400 mt-1" data-testid="stock-available">{available}</p>
          </div>
          <div className="nyx-card rounded p-5">
            <span className="text-gray-500 text-xs font-mono uppercase tracking-widest">Entregue</span>
            <p className="font-heading text-3xl font-bold text-violet-400 mt-1" data-testid="stock-delivered">{delivered}</p>
          </div>
        </div>

        {/* Add Stock Form */}
        <div className="nyx-card rounded p-6 mb-8" data-testid="add-stock-form">
          <h3 className="font-heading text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-violet-400" /> Adicionar Estoque em Massa
          </h3>
          <form onSubmit={handleAddStock}>
            <textarea
              value={bulkCodes}
              onChange={e => setBulkCodes(e.target.value)}
              placeholder="Cole os códigos aqui (um por linha)&#10;&#10;Exemplo:&#10;XXXX-XXXX-XXXX-XXXX&#10;YYYY-YYYY-YYYY-YYYY"
              className="nyx-input w-full px-4 py-3 rounded text-sm min-h-[150px] font-mono resize-y mb-4"
              data-testid="stock-codes-input"
            />
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-xs">
                {bulkCodes.split('\n').filter(l => l.trim()).length} código(s)
              </span>
              <button
                type="submit"
                disabled={adding}
                className="nyx-gradient-btn rounded px-6 py-3 text-white text-sm font-bold uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                data-testid="add-stock-btn"
              >
                {adding ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><Plus className="w-4 h-4" /> Adicionar</>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Stock List */}
        <div className="nyx-card rounded overflow-hidden" data-testid="stock-list">
          <div className="px-5 py-3 border-b border-white/5">
            <h3 className="font-heading text-sm font-semibold text-white uppercase tracking-wider">Itens do Estoque</h3>
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="px-5 py-8 text-center text-gray-500">Carregando...</div>
            ) : stock.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-500">Nenhum item no estoque</div>
            ) : (
              <table className="w-full">
                <thead className="sticky top-0 bg-[#101016]">
                  <tr className="border-b border-white/5">
                    <th className="text-left px-5 py-2 text-xs font-mono text-gray-500 uppercase tracking-widest">Código</th>
                    <th className="text-left px-5 py-2 text-xs font-mono text-gray-500 uppercase tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stock.map(item => (
                    <tr key={item.id} className="border-b border-white/5">
                      <td className="px-5 py-2.5">
                        <span className="text-gray-300 text-xs font-mono">{item.code_or_content}</span>
                      </td>
                      <td className="px-5 py-2.5">
                        {item.delivered ? (
                          <span className="flex items-center gap-1 text-violet-400 text-xs"><CheckCircle2 className="w-3 h-3" /> Entregue</span>
                        ) : (
                          <span className="flex items-center gap-1 text-green-400 text-xs"><Clock className="w-3 h-3" /> Disponível</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
