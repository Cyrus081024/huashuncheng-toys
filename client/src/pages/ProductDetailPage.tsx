import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (id) {
      productAPI.getDetail(parseInt(id)).then(res => setProduct(res.data.product)).catch(() => {});
    }
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    setMsg('');
    try {
      await addToCart(product.id, quantity);
      setMsg('已添加到购物车');
    } catch (err: any) {
      setMsg(err.response?.data?.message || '添加失败');
    }
    setAdding(false);
  };

  if (!product) return <div className="page"><p style={{ textAlign: 'center', padding: '60px 0' }}>加载中...</p></div>;

  const specs = product.specs || {};

  return (
    <div className="page">
      <div className="product-detail">
        <div className="gallery">
          <img className="main-img" src={product.images?.[0] || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" fill="%23ddd"><rect width="500" height="500"/></svg>'} alt={product.name} />
        </div>
        <div className="info">
          <span style={{ fontSize: '.85rem', color: 'var(--secondary)' }}>{product.category_name}</span>
          <h1>{product.name}</h1>
          <div className="price">¥{product.price.toFixed(2)}</div>
          <div className="meta">
            <span>销量: {product.sales}</span>
            <span>库存: {product.stock}</span>
          </div>
          <p style={{ color: 'var(--text-light)', lineHeight: 1.8 }}>{product.description}</p>

          <div className="qty-control">
            <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
            <input type="number" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))} />
            <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary btn-lg" onClick={handleAddToCart} disabled={adding}>
              {adding ? '添加中...' : '加入购物车'}
            </button>
            <button className="btn btn-lg" style={{ background: 'var(--accent)', color: '#fff' }} onClick={() => { handleAddToCart(); navigate('/cart'); }}>
              立即购买
            </button>
          </div>
          {msg && <p style={{ marginTop: '12px', color: msg.includes('失败') ? 'var(--danger)' : 'var(--success)', fontSize: '.9rem' }}>{msg}</p>}

          {Object.keys(specs).length > 0 && (
            <div className="specs">
              <h3 style={{ marginBottom: '12px', fontSize: '1rem' }}>产品规格</h3>
              <table>
                <tbody>
                  {Object.entries(specs).map(([k, v]) => (
                    <tr key={k}><td>{k}</td><td>{v as string}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
