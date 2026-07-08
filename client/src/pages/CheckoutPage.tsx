import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../services/api';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ receiver_name: '', receiver_phone: '', receiver_address: '', remark: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!user) { navigate('/login'); return null; }
  if (items.length === 0) { navigate('/cart'); return null; }

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.receiver_name || !form.receiver_phone || !form.receiver_address) {
      setError('请填写完整的收货信息'); return;
    }
    setSubmitting(true);
    setError('');
    try {
      await orderAPI.create(form);
      await clearCart();
      navigate('/orders');
    } catch (err: any) {
      setError(err.response?.data?.message || '下单失败');
    }
    setSubmitting(false);
  };

  return (
    <div className="page" style={{ maxWidth: '800px' }}>
      <div className="page-header"><h1>确认订单</h1></div>

      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>商品明细</h3>
        {items.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <span>{item.product_name} × {item.quantity}</span>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>¥{(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>
          <span>合计</span><span>¥{total.toFixed(2)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>收货信息</h3>
        {error && <div className="auth-form"><div className="error">{error}</div></div>}
        <div className="input-group"><label>收货人</label><input className="input" value={form.receiver_name} onChange={e => setForm({ ...form, receiver_name: e.target.value })} placeholder="请输入收货人姓名" /></div>
        <div className="input-group"><label>联系电话</label><input className="input" value={form.receiver_phone} onChange={e => setForm({ ...form, receiver_phone: e.target.value })} placeholder="请输入联系电话" /></div>
        <div className="input-group"><label>收货地址</label><input className="input" value={form.receiver_address} onChange={e => setForm({ ...form, receiver_address: e.target.value })} placeholder="请输入详细收货地址" /></div>
        <div className="input-group"><label>备注</label><textarea className="input" rows={3} value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} placeholder="订单备注（选填）" /></div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/cart" className="btn btn-outline">返回购物车</Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ flex: 1 }}>
            {submitting ? '提交中...' : `提交订单 ¥${total.toFixed(2)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
