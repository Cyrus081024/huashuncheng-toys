/**
 * 商品路由 - 商品列表、详情、推荐、搜索
 */
const express = require('express');
const { queryAll, queryOne, saveDatabase } = require('../database');

const router = express.Router();

// 商品列表（支持分页、分类筛选、排序、搜索）
router.get('/', (req, res) => {
  try {
    let { page = 1, page_size = 12, category_id, sort, keyword, status } = req.query;
    page = Math.max(1, parseInt(page));
    page_size = Math.min(50, Math.max(1, parseInt(page_size) || 12));
    const offset = (page - 1) * page_size;

    let where = ['p.status = ?'];
    let params = [status || 'on'];

    if (category_id) { where.push('p.category_id = ?'); params.push(parseInt(category_id)); }
    if (keyword) { where.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`); }

    const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

    // 排序
    let orderBy = 'ORDER BY p.id DESC';
    if (sort === 'price_asc') orderBy = 'ORDER BY p.price ASC';
    else if (sort === 'price_desc') orderBy = 'ORDER BY p.price DESC';
    else if (sort === 'sales') orderBy = 'ORDER BY p.sales DESC';
    else if (sort === 'newest') orderBy = 'ORDER BY p.id DESC';

    const countRow = queryOne(
      `SELECT COUNT(*) as total FROM products p ${whereClause}`, params
    );
    const total = countRow ? countRow.total : 0;

    const products = queryAll(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ${whereClause} ${orderBy} LIMIT ? OFFSET ?`,
      [...params, page_size, offset]
    );

    res.json({
      products,
      pagination: { page, page_size, total, total_pages: Math.ceil(total / page_size) }
    });
  } catch (err) {
    console.error('[商品列表]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 热销推荐
router.get('/hot', (req, res) => {
  try {
    const limit = Math.min(20, parseInt(req.query.limit) || 8);
    const products = queryAll(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.status = ? ORDER BY p.sales DESC LIMIT ?',
      ['on', limit]
    );
    res.json({ products });
  } catch (err) {
    console.error('[热销推荐]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 商品详情
router.get('/:id', (req, res) => {
  try {
    const product = queryOne(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [parseInt(req.params.id)]
    );
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }
    // 解析 JSON 字段
    try { product.images = JSON.parse(product.images || '[]'); } catch { product.images = []; }
    try { product.specs = JSON.parse(product.specs || '{}'); } catch { product.specs = {}; }
    res.json({ product });
  } catch (err) {
    console.error('[商品详情]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
