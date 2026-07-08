import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', email: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) { navigate('/'); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('两次输入的密码不一致'); return; }
    if (form.password.length < 6) { setError('密码长度不能少于6位'); return; }
    setLoading(true);
    try {
      await register(form.username, form.password, form.email);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || '注册失败');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>创建账号</h2>
        <p className="subtitle">注册玩趣玩具账号，开启购物之旅</p>
        {error && <div className="error">{error}</div>}
        <div className="input-group"><label>用户名</label><input className="input" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="请输入用户名" /></div>
        <div className="input-group"><label>邮箱</label><input className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="请输入邮箱" /></div>
        <div className="input-group"><label>密码</label><input className="input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="请输入密码（至少6位）" /></div>
        <div className="input-group"><label>确认密码</label><input className="input" type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="请再次输入密码" /></div>
        <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
          {loading ? '注册中...' : '注册'}
        </button>
        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '.9rem' }}>
          已有账号？<Link to="/login" style={{ color: 'var(--primary)' }}>立即登录</Link>
        </p>
      </form>
    </div>
  );
}
