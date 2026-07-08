import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import Pagination from '../components/Pagination';

const statusMap: Record<string, string> = {
  pending: '待付款', paid: '已付款', shipped: '已发货', completed: '已完成', cancelled: '已取消'
};

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, page_size: 10 };
      if (status) params.status = status;
      const res = await orderAPI.getList(params);
      setOrders(res.data.orders);
      setPagination(res.data.pagination);
    } catch {}
    setLoading(false);
  }, [page, status]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleCancel = async (id: number) => {
    if (!confirm('确定取消此订单？')) return;
    try { await orderAPI.cancel(id); fetchOrders(); } catch {}
  };

  const handleComplete = async (id: number) => {
    if (!confirm('确定已收到货？')) return;
    try { await orderAPI.complete(id); fetchOrders(); } catch {}
  };

  if (!user) return null;

  return (
    <div className="page">
      <div className="page-header"><h1>我的订单</h1></div>

      <div className="filter-bar">
        <button className={`btn btn-sm ${!status ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setStatus(''); setPage(1); }}>全部</button>
        {Object.entries(statusMap).map(([k, v]) => (
          <button key={k} className={`btn btn-sm ${status === k ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setStatus(k); setPage(1); }}>{v}</button>
        ))}
      </div>

      {loading ? <p style={{ textAlign: 'center', padding: '40px 0' }}>加载中...</p> :
       orders.length === 0 ? <p style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-light)' }}>暂无订单</p> :
       orders.map(order => (
        <div key={order.id} className="order-card">
          <div className="order-header">
            <div><span className="order-no">{order.order_no}</span><span style={{ marginLeft: '16px', fontSize: '.8rem', color: 'var(--text-light)' }}>{order.created_at}</span></div>
            <span className={`order-status status-${order.status}`}>{statusMap[order.status] || order.status}</span>
          </div>
          <div style={{ marginBottom: '8px', fontSize: '.9rem' }}>收货人: {order.receiver_name} | {order.receiver_phone}</div>
          <div style={{ fontSize: '.9rem', color: 'var(--text-light)', marginBottom: '8px' }}>{order.receiver_address}</div>
          {order.items && (
            <div className="order-items">
              {order.items.slice(0, 5).map((item: any) => (
                <div key={item.id} className="order-item">
                  <span>{item.product_name} × {item.quantity}</span>
                  <span style={{ color: 'var(--primary)' }}>¥{(item.product_price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>合计: ¥{order.total_amount.toFixed(2)}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {order.status === 'pending' && <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order.id)}>取消</button>}
              {order.status === 'shipped' && <button className="btn btn-primary btn-sm" onClick={() => handleComplete(order.id)}>确认收货</button>}
              <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">详情</Link>
            </div>
          </div>
        </div>
      ))}
      <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={p => setPage(p)} />
    </div>
  );
}
