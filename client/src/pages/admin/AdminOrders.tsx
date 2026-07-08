import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import Pagination from '../../components/Pagination';

const statusMap: Record<string, string> = { pending: '待付款', paid: '已付款', shipped: '已发货', completed: '已完成', cancelled: '已取消' };
const nextStatus: Record<string, string[]> = {
  pending: ['paid', 'cancelled'], paid: ['shipped', 'cancelled'], shipped: ['completed'], completed: [], cancelled: []
};

export default function AdminOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      const params: any = { page, page_size: 20 };
      if (statusFilter) params.status = statusFilter;
      const res = await adminAPI.getOrders(params);
      setOrders(res.data.orders);
      setPagination(res.data.pagination);
    } catch {}
  }, [page, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  const handleStatus = async (id: number, status: string) => {
    if (!confirm(`确定将订单状态变更为「${statusMap[status]}」？`)) return;
    await adminAPI.updateOrderStatus(id, status);
    fetchOrders();
  };

  return (
    <div className="page" style={{ padding: 0 }}>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div style={{ padding: '16px 24px', fontSize: '1.1rem', fontWeight: 600 }}>管理后台</div>
          <a href="/admin">仪表盘</a><a href="/admin/products">商品管理</a><a href="/admin/orders" className="active">订单管理</a><a href="/admin/users">用户管理</a>
        </aside>
        <div className="admin-main">
          <h2 style={{ marginBottom: '16px' }}>订单管理</h2>

          <div className="filter-bar" style={{ marginBottom: '16px' }}>
            <button className={`btn btn-sm ${!statusFilter ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setStatusFilter(''); setPage(1); }}>全部</button>
            {Object.entries(statusMap).map(([k, v]) => (
              <button key={k} className={`btn btn-sm ${statusFilter === k ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setStatusFilter(k); setPage(1); }}>{v}</button>
            ))}
          </div>

          <table className="data-table">
            <thead><tr><th>ID</th><th>订单号</th><th>用户</th><th>金额</th><th>收货人</th><th>状态</th><th>时间</th><th>操作</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td>{o.id}</td><td>{o.order_no}</td><td>{o.username}</td>
                  <td style={{ color: 'var(--primary)' }}>¥{o.total_amount.toFixed(2)}</td>
                  <td>{o.receiver_name}</td>
                  <td><span className={`order-status status-${o.status}`}>{statusMap[o.status]}</span></td>
                  <td style={{ fontSize: '.85rem' }}>{o.created_at}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {(nextStatus[o.status] || []).map(s => (
                        <button key={s} className={`btn btn-sm ${s === 'cancelled' ? 'btn-danger' : 'btn-primary'}`} onClick={() => handleStatus(o.id, s)}>
                          {s === 'paid' ? '确认付款' : s === 'shipped' ? '发货' : s === 'completed' ? '完成' : s === 'cancelled' ? '取消' : statusMap[s]}
                        </button>
                      ))}
                    </div>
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
