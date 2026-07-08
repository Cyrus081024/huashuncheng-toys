import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import Pagination from '../../components/Pagination';

export default function AdminProducts() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', category_id: '1', images: '', specs: '' });

  const fetchProducts = useCallback(async () => {
    try {
      const res = await adminAPI.getProducts({ page, page_size: 20 });
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch {}
  }, [page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name, description: form.description,
      price: parseFloat(form.price), stock: parseInt(form.stock),
      category_id: parseInt(form.category_id),
      images: form.images ? form.images.split(',').map(s => s.trim()).filter(Boolean) : [],
      specs: form.specs ? JSON.parse(form.specs || '{}') : {},
    };
    try {
      if (editId) await adminAPI.updateProduct(editId, data);
      else await adminAPI.createProduct(data);
      setShowForm(false); setEditId(null);
      setForm({ name: '', description: '', price: '', stock: '', category_id: '1', images: '', specs: '' });
      fetchProducts();
    } catch {}
  };

  const openEdit = (p: any) => {
    setEditId(p.id);
    setForm({ name: p.name, description: p.description || '', price: String(p.price), stock: String(p.stock), category_id: String(p.category_id || '1'), images: (p.images || []).join(', '), specs: JSON.stringify(p.specs || {}) });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该商品？')) return;
    await adminAPI.deleteProduct(id);
    fetchProducts();
  };

  return (
    <div className="page" style={{ padding: 0 }}>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div style={{ padding: '16px 24px', fontSize: '1.1rem', fontWeight: 600 }}>管理后台</div>
          <a href="/admin">仪表盘</a><a href="/admin/products" className="active">商品管理</a><a href="/admin/orders">订单管理</a><a href="/admin/users">用户管理</a>
        </aside>
        <div className="admin-main">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2>商品管理</h2>
            <button className="btn btn-primary" onClick={() => { setEditId(null); setForm({ name: '', description: '', price: '', stock: '', category_id: '1', images: '', specs: '' }); setShowForm(!showForm); }}>
              {showForm ? '取消' : '添加商品'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="card" style={{ padding: '20px', marginBottom: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="input-group"><label>商品名</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="input-group"><label>分类</label><select className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}><option value="1">玩具遥控车</option><option value="2">吸塑产品</option></select></div>
                <div className="input-group"><label>价格</label><input className="input" type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div className="input-group"><label>库存</label><input className="input" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required /></div>
              </div>
              <div className="input-group"><label>描述</label><textarea className="input" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              <div className="input-group"><label>图片URL（逗号分隔）</label><input className="input" value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} placeholder="/uploads/sample/xxx.jpg" /></div>
              <div className="input-group"><label>规格 (JSON格式)</label><input className="input" value={form.specs} onChange={e => setForm({ ...form, specs: e.target.value })} placeholder='{"材质":"PVC"}' /></div>
              <button type="submit" className="btn btn-primary">{editId ? '更新' : '创建'}</button>
            </form>
          )}

          <table className="data-table">
            <thead><tr><th>ID</th><th>名称</th><th>分类</th><th>价格</th><th>库存</th><th>销量</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td><td>{p.name}</td><td>{p.category_name || '-'}</td>
                  <td style={{ color: 'var(--primary)' }}>¥{p.price.toFixed(2)}</td>
                  <td>{p.stock}</td><td>{p.sales}</td>
                  <td><span style={{ color: p.status === 'on' ? 'var(--success)' : 'var(--danger)' }}>{p.status === 'on' ? '上架' : '下架'}</span></td>
                  <td>
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(p)} style={{ marginRight: '4px' }}>编辑</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
