import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) { navigate('/'); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>欢迎回来</h2>
        <p className="subtitle">登录您的玩趣玩具账号</p>
        {error && <div className="error">{error}</div>}
        <div className="input-group"><label>用户名</label><input className="input" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="请输入用户名" /></div>
        <div className="input-group"><label>密码</label><input className="input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="请输入密码" /></div>
        <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
          {loading ? '登录中...' : '登录'}
        </button>
        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '.9rem' }}>
          还没有账号？<Link to="/register" style={{ color: 'var(--primary)' }}>立即注册</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: '8px', fontSize: '.8rem', color: 'var(--text-light)' }}>
          管理员演示: admin / admin123
        </p>
      </form>
    </div>
  );
}
