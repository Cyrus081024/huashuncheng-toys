import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import Pagination from '../../components/Pagination';

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1 });
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await adminAPI.getUsers({ page, page_size: 20 });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch {}
  }, [page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  return (
    <div className="page" style={{ padding: 0 }}>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div style={{ padding: '16px 24px', fontSize: '1.1rem', fontWeight: 600 }}>管理后台</div>
          <a href="/admin">仪表盘</a><a href="/admin/products">商品管理</a><a href="/admin/orders">订单管理</a><a href="/admin/users" className="active">用户管理</a>
        </aside>
        <div className="admin-main">
          <h2 style={{ marginBottom: '16px' }}>用户管理</h2>
          <table className="data-table">
            <thead><tr><th>ID</th><th>用户名</th><th>邮箱</th><th>手机</th><th>角色</th><th>注册时间</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.username}</td><td>{u.email}</td>
                  <td>{u.phone || '-'}</td>
                  <td><span style={{ color: u.role === 'admin' ? 'var(--primary)' : 'var(--text)' }}>{u.role === 'admin' ? '管理员' : '用户'}</span></td>
                  <td style={{ fontSize: '.85rem' }}>{u.created_at}</td>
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
