import { Link } from 'react-router-dom';

interface ProductCardProps {
  id: number;
  name: string;
  description: string;
  price: number;
  images: string[];
  sales: number;
  category_name?: string;
}

export default function ProductCard({ id, name, description, price, images, sales, category_name }: ProductCardProps) {
  const imgSrc = images.length > 0 ? images[0] : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="260" height="200" fill="%23ddd"><rect width="260" height="200"/><text x="130" y="105" text-anchor="middle" fill="%23999">暂无图片</text></svg>';

  return (
    <Link to={`/products/${id}`} className="card">
      <img className="card-img" src={imgSrc} alt={name} loading="lazy" />
      <div className="card-body">
        {category_name && <span style={{ fontSize: '.75rem', color: 'var(--secondary)', marginBottom: '4px', display: 'block' }}>{category_name}</span>}
        <div className="card-title">{name}</div>
        <div className="card-desc">{description}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-price">¥{price.toFixed(2)}</span>
          <span style={{ fontSize: '.8rem', color: 'var(--text-light)' }}>已售 {sales}</span>
        </div>
      </div>
    </Link>
  );
}
