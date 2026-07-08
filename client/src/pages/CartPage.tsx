import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, loading, updateQuantity, removeItem } = useCart();

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading) return <div className="page"><p style={{ textAlign: 'center', padding: '60px 0' }}>加载中...</p></div>;

  return (
    <div className="page">
      <div className="page-header"><h1>购物车</h1></div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--text-light)' }}>购物车是空的</p>
          <Link to="/products" className="btn btn-primary">去逛逛</Link>
        </div>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr><th>商品</th><th>单价</th><th>数量</th><th>小计</th><th>操作</th></tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td>
                    <div className="cart-product">
                      <img src={item.images?.[0] || ''} alt={item.product_name} />
                      <div>
                        <Link to={`/products/${item.product_id}`} style={{ fontWeight: 600 }}>{item.product_name}</Link>
                        {item.status !== 'on' && <span style={{ color: 'var(--danger)', fontSize: '.8rem', display: 'block' }}>已下架</span>}
                      </div>
                    </div>
                  </td>
                  <td>¥{item.price.toFixed(2)}</td>
                  <td>
                    <div className="qty-control" style={{ margin: 0 }}>
                      <button onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <input type="text" value={item.quantity} readOnly />
                      <button onClick={() => item.quantity < item.stock && updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--primary)' }}>¥{(item.price * item.quantity).toFixed(2)}</td>
                  <td><button className="btn btn-outline btn-sm" onClick={() => removeItem(item.id)}>删除</button></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-summary">
            <div className="row"><span>商品数量</span><span>{items.reduce((s, i) => s + i.quantity, 0)} 件</span></div>
            <div className="row total"><span>合计</span><span>¥{total.toFixed(2)}</span></div>
            <Link to="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '16px' }}>去结算</Link>
          </div>
        </>
      )}
    </div>
  );
}
