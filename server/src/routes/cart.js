/**
 * 购物车路由 - 增删改查
 */
const express = require('express');
const { queryAll, queryOne, runAndGetId, run, saveDatabase } = require('../database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// 购物车列表
router.get('/', (req, res) => {
  try {
    const items = queryAll(
      `SELECT ci.*, p.name as product_name, p.price, p.stock, p.status, p.images 
       FROM cart_items ci JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = ? ORDER BY ci.created_at DESC`,
      [req.user.id]
    );
    // 解析 images JSON
    items.forEach(item => {
      try { item.images = JSON.parse(item.images || '[]'); } catch { item.images = []; }
    });
    res.json({ items });
  } catch (err) {
    console.error('[购物车列表]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 添加到购物车
router.post('/', (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    if (!product_id) return res.status(400).json({ message: '缺少商品ID' });

    // 验证商品存在且上架
    const product = queryOne('SELECT id, stock, status FROM products WHERE id = ?', [product_id]);
    if (!product || product.status !== 'on') {
      return res.status(404).json({ message: '商品不存在或已下架' });
    }

    // 检查是否已在购物车
    const existing = queryOne('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, product_id]);
    if (existing) {
      const newQty = existing.quantity + parseInt(quantity);
      if (newQty > product.stock) return res.status(400).json({ message: '超出库存数量' });
      run('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQty, existing.id]);
    } else {
      if (parseInt(quantity) > product.stock) return res.status(400).json({ message: '超出库存数量' });
      run('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)', [req.user.id, product_id, parseInt(quantity)]);
    }
    saveDatabase();
    res.json({ message: '已添加到购物车' });
  } catch (err) {
    console.error('[添加购物车]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 修改数量
router.put('/:id', (req, res) => {
  try {
    const { quantity } = req.body;
    const item = queryOne(
      `SELECT ci.id, ci.quantity, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.id = ? AND ci.user_id = ?`,
      [parseInt(req.params.id), req.user.id]
    );
    if (!item) return res.status(404).json({ message: '购物车项不存在' });
    if (quantity > item.stock) return res.status(400).json({ message: '超出库存数量' });
    run('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, item.id]);
    saveDatabase();
    res.json({ message: '更新成功' });
  } catch (err) {
    console.error('[更新购物车]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除单个
router.delete('/:id', (req, res) => {
  try {
    run('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [parseInt(req.params.id), req.user.id]);
    saveDatabase();
    res.json({ message: '已删除' });
  } catch (err) {
    console.error('[删除购物车]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 清空购物车
router.delete('/', (req, res) => {
  try {
    run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    saveDatabase();
    res.json({ message: '已清空' });
  } catch (err) {
    console.error('[清空购物车]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
