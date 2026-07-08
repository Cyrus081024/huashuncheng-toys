import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const categoryId = searchParams.get('category') || '';
  const keyword = searchParams.get('keyword') || '';
  const sort = searchParams.get('sort') || 'default';
  const page = parseInt(searchParams.get('page') || '1');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, page_size: 12, sort };
      if (categoryId) params.category_id = categoryId;
      if (keyword) params.keyword = keyword;
      const res = await productAPI.getList(params);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch {}
    setLoading(false);
  }, [categoryId, keyword, sort, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    productAPI.getCategories().then(res => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    if (key !== 'page') params.delete('page');
    setSearchParams(params);
  };

  const catLabel = categoryId ? categories.find(c => c.id === parseInt(categoryId))?.name : '';

  return (
    <div className="page">
      <div className="page-header">
        <h1>{catLabel ? catLabel : keyword ? `搜索: "${keyword}"` : '全部商品'}</h1>
        <p>共 {pagination.total} 件商品</p>
      </div>

      <div className="filter-bar">
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className={`btn btn-sm ${!categoryId ? 'btn-primary' : 'btn-outline'}`} onClick={() => updateParam('category', '')}>全部</button>
          {categories.map(c => (
            <button key={c.id} className={`btn btn-sm ${categoryId === String(c.id) ? 'btn-primary' : 'btn-outline'}`} onClick={() => updateParam('category', String(c.id))}>{c.name}</button>
          ))}
        </div>
        <select value={sort} onChange={e => updateParam('sort', e.target.value)}>
          <option value="default">默认排序</option>
          <option value="sales">按销量</option>
          <option value="price_asc">价格从低到高</option>
          <option value="price_desc">价格从高到低</option>
        </select>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-light)' }}>加载中...</p>
      ) : products.length === 0 ? (
        <p style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-light)' }}>暂无商品</p>
      ) : (
        <>
          <div className="product-grid">
            {products.map(p => <ProductCard key={p.id} {...p} />)}
          </div>
          <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={p => updateParam('page', String(p))} />
        </>
      )}
    </div>
  );
}
