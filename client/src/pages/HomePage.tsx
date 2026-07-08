import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import Banner from '../components/Banner';

interface Product {
  id: number; name: string; description: string; price: number; images: string[]; sales: number; category_name?: string;
}

export default function HomePage() {
  const [recommended, setRecommended] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    productAPI.getRecommended().then(res => setRecommended(res.data.products || [])).catch(() => {});
    productAPI.getCategories().then(res => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  return (
    <div className="page">
      <Banner />

      {/* 分类导航 */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              style={{
                flex: '1 1 200px', padding: '30px 20px', background: 'var(--white)', borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow)', textAlign: 'center', transition: 'transform .2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = '')}
            >
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{cat.id === 1 ? '🏎️' : '📦'}</div>
              <div style={{ fontWeight: 600, marginBottom: '4px' }}>{cat.name}</div>
              <div style={{ fontSize: '.85rem', color: 'var(--text-light)' }}>{cat.description}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* 推荐商品 */}
      <section>
        <div className="page-header">
          <h1>🔥 热销推荐</h1>
          <p>最受欢迎的玩具产品，大家都在买</p>
        </div>
        <div className="product-grid">
          {recommended.map(product => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>
    </div>
  );
}
