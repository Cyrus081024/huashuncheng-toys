import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          🚗 华顺诚玩具
        </Link>

        <nav className="header-nav">
          <Link to="/">首页</Link>
          <Link to="/products?category=1">遥控车</Link>
          <Link to="/products?category=2">吸塑产品</Link>
          <Link to="/products">全部商品</Link>
        </nav>

        <div className="header-actions">
          <Link to="/cart" className="cart-badge" title="购物车">
            🛒
            {count > 0 && <span className="count">{count}</span>}
          </Link>

          {user ? (
            <div className="header-user">
              <span>{user.username}</span>
              <div className="user-dropdown">
                <Link to="/orders">我的订单</Link>
                <Link to="/profile">个人信息</Link>
                {user.role === 'admin' && <Link to="/admin">管理后台</Link>}
                <button onClick={() => { logout(); navigate('/'); }}>退出登录</button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="btn btn-outline btn-sm">登录</Link>
          )}
        </div>
      </div>
    </header>
  );
}
