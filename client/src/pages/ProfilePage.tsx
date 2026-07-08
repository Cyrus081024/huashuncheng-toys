import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ phone: '', email: '' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm({ phone: user.phone || '', email: user.email || '' });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await authAPI.updateProfile({ phone: form.phone, email: form.email });
      updateUser(res.data.user);
      setMsg('保存成功');
    } catch (err: any) {
      setMsg(err.response?.data?.message || '保存失败');
    }
    setSaving(false);
  };

  if (!user) return null;

  return (
    <div className="page" style={{ maxWidth: '600px' }}>
      <div className="page-header"><h1>个人信息</h1></div>
      <form onSubmit={handleSubmit} className="card" style={{ padding: '24px' }}>
        <div className="input-group"><label>用户名</label><input className="input" value={user.username} disabled /></div>
        <div className="input-group"><label>邮箱</label><input className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
        <div className="input-group"><label>手机号</label><input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="请输入手机号" /></div>
        {msg && <p style={{ color: msg.includes('失败') ? 'var(--danger)' : 'var(--success)', fontSize: '.9rem', marginBottom: '12px' }}>{msg}</p>}
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中...' : '保存修改'}</button>
        <div style={{ marginTop: '16px', fontSize: '.85rem', color: 'var(--text-light)' }}>
          注册时间: {user.created_at || '-'} | 角色: {user.role === 'admin' ? '管理员' : '普通用户'}
        </div>
      </form>
    </div>
  );
}
