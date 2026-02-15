import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { Plus, Pencil, Trash2, Package, X, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', image_url: '', category: 'geral', active: true });

  const fetchProducts = () => {
    setLoading(true);
    adminAPI.products().then(r => setProducts(r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', price: '', image_url: '', category: 'geral', active: true });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, description: p.description, price: String(p.price), image_url: p.image_url, category: p.category, active: p.active });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form, price: parseFloat(form.price) || 0 };
    try {
      if (editing) {
        await adminAPI.updateProduct(editing.id, data);
        toast.success('Produto atualizado');
      } else {
        await adminAPI.createProduct(data);
        toast.success('Produto criado');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erro ao salvar produto');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este produto?')) return;
    try {
      await adminAPI.deleteProduct(id);
      toast.success('Produto excluído');
      fetchProducts();
    } catch {
      toast.error('Erro ao excluir');
    }
  };

  const toggleActive = async (p) => {
    try {
      await adminAPI.updateProduct(p.id, { active: !p.active });
      fetchProducts();
    } catch {
      toast.error('Erro ao atualizar');
    }
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-mono text-xs text-violet-400/60 uppercase tracking-widest mb-2">Gerenciar</p>
            <h1 className="font-heading text-3xl font-bold text-white uppercase tracking-tight" data-testid="admin-products-title">
              Produtos
            </h1>
          </div>
          <button
            onClick={openCreate}
            className="nyx-gradient-btn rounded px-5 py-3 text-white text-sm font-bold uppercase tracking-wider flex items-center gap-2"
            data-testid="create-product-btn"
          >
            <Plus className="w-4 h-4" /> Novo Produto
          </button>
        </div>

        {/* Products Table */}
        <div className="nyx-card rounded overflow-hidden" data-testid="products-table">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Produto</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Categoria</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Preço</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Estoque</th>
                  <th className="text-left px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-right px-5 py-3 text-xs font-mono text-gray-500 uppercase tracking-widest">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-500">Carregando...</td></tr>
                ) : products.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-500">Nenhum produto</td></tr>
                ) : products.map(p => (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded object-cover border border-white/5" />
                        <span className="text-white text-sm font-medium truncate max-w-[200px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-gray-400 text-xs font-mono uppercase">{p.category}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-white text-sm font-heading font-bold">R$ {p.price.toFixed(2).replace('.', ',')}</span>
                    </td>
                    <td className="px-5 py-3">
                      <Link to={`/admin/estoque/${p.id}`} className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300 text-xs font-mono">
                        <Package className="w-3 h-3" /> {p.stock_count || 0}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => toggleActive(p)} className="flex items-center gap-1.5" data-testid={`toggle-active-${p.id}`}>
                        {p.active ? (
                          <span className="flex items-center gap-1 text-green-400 text-xs"><Eye className="w-3 h-3" /> Ativo</span>
                        ) : (
                          <span className="flex items-center gap-1 text-gray-500 text-xs"><EyeOff className="w-3 h-3" /> Inativo</span>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(p)} className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-all" data-testid={`edit-product-${p.id}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/5 rounded transition-all" data-testid={`delete-product-${p.id}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="product-modal">
          <div className="bg-[#101016] border border-white/10 rounded max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl font-bold text-white uppercase">
                {editing ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Nome</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="nyx-input w-full px-4 py-3 rounded text-sm" required data-testid="product-name-input" />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Descrição</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="nyx-input w-full px-4 py-3 rounded text-sm min-h-[100px] resize-y" data-testid="product-desc-input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Preço (R$)</label>
                  <input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="nyx-input w-full px-4 py-3 rounded text-sm" required data-testid="product-price-input" />
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">Categoria</label>
                  <input type="text" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="nyx-input w-full px-4 py-3 rounded text-sm" data-testid="product-category-input" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-1.5">URL da Imagem</label>
                <input type="url" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} className="nyx-input w-full px-4 py-3 rounded text-sm" placeholder="https://..." data-testid="product-image-input" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} id="active" className="accent-violet-600" />
                <label htmlFor="active" className="text-gray-400 text-sm">Produto ativo (visível na loja)</label>
              </div>
              <button type="submit" className="nyx-gradient-btn rounded w-full py-3 text-white font-bold uppercase tracking-widest text-sm" data-testid="product-submit-btn">
                {editing ? 'Salvar Alterações' : 'Criar Produto'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
