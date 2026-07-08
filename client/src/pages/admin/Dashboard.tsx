import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    adminAPI.getDashboard().then(res => setStats(res.data.stats)).catch(() => {});
  }, []);

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'admin') return <Navigate to="/" />;

  return (
    <div className="page" style={{ padding: 0 }}>
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-main">
          <h2 style={{ marginBottom: '24px' }}>仪表盘</h2>

          {stats && (
            <>
              <div className="stat-grid">
                <div className="stat-card"><div className="label">用户总数</div><div className="value">{stats.totalUsers}</div></div>
                <div className="stat-card"><div className="label">商品总数</div><div className="value">{stats.totalProducts}</div></div>
                <div className="stat-card"><div className="label">订单总数</div><div className="value">{stats.totalOrders}</div></div>
                <div className="stat-card"><div className="label">总营收</div><div className="value">¥{stats.totalRevenue.toFixed(2)}</div></div>
                <div className="stat-card"><div className="label">待处理订单</div><div className="value" style={{ color: 'var(--warning)' }}>{stats.pendingOrders}</div></div>
              </div>

              <h3 style={{ marginBottom: '16px' }}>最近订单</h3>
              <table className="data-table">
                <thead><tr><th>订单号</th><th>用户</th><th>金额</th><th>状态</th><th>时间</th></tr></thead>
                <tbody>
                  {stats.recentOrders.map((o: any) => (
                    <tr key={o.id}>
                      <td>{o.order_no}</td><td>{o.username}</td>
                      <td style={{ color: 'var(--primary)' }}>¥{o.total_amount.toFixed(2)}</td>
                      <td>{statusLabel(o.status)}</td><td>{o.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div style={{ padding: '16px 24px', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,.1)', marginBottom: '8px' }}>管理后台</div>
      <Link to="/admin">仪表盘</Link>
      <Link to="/admin/products">商品管理</Link>
      <Link to="/admin/orders">订单管理</Link>
      <Link to="/admin/users">用户管理</Link>
    </aside>
  );
}

function statusLabel(s: string) {
  const map: Record<string, string> = { pending: '待付款', paid: '已付款', shipped: '已发货', completed: '已完成', cancelled: '已取消' };
  return map[s] || s;
}
