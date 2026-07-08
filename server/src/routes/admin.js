/**
 * 管理后台路由 - 仪表盘、商品CRUD、订单管理、用户管理
 */
const express = require('express');
const { queryAll, queryOne, runAndGetId, run, saveDatabase } = require('../database');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);
router.use(requireAdmin);

// 仪表盘统计
router.get('/dashboard', (req, res) => {
  try {
    const totalUsers = queryOne('SELECT COUNT(*) as count FROM users')?.count || 0;
    const totalProducts = queryOne('SELECT COUNT(*) as count FROM products')?.count || 0;
    const totalOrders = queryOne('SELECT COUNT(*) as count FROM orders')?.count || 0;
    const revenueRow = queryOne("SELECT COALESCE(SUM(total_amount),0) as total FROM orders WHERE status != 'cancelled'");
    const totalRevenue = revenueRow?.total || 0;
    const pendingOrders = queryOne("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'")?.count || 0;

    const recentOrders = queryAll(
      `SELECT o.id, o.order_no, o.status, o.total_amount, o.created_at, u.username
       FROM orders o LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 10`
    );

    res.json({
      stats: { totalUsers, totalProducts, totalOrders, totalRevenue, pendingOrders, recentOrders }
    });
  } catch (err) {
    console.error('[仪表盘]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 商品列表
router.get('/products', (req, res) => {
  try {
    let { page = 1, page_size = 20, status } = req.query;
    page = Math.max(1, parseInt(page));
    page_size = Math.min(100, parseInt(page_size));
    const offset = (page - 1) * page_size;

    let where = ['1=1'];
    let params = [];
    if (status) { where.push('p.status = ?'); params.push(status); }

    const countRow = queryOne(
      `SELECT COUNT(*) as total FROM products p WHERE ${where.join(' AND ')}`, params
    );
    const total = countRow?.total || 0;

    const products = queryAll(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${where.join(' AND ')} ORDER BY p.id DESC LIMIT ? OFFSET ?`,
      [...params, page_size, offset]
    );

    res.json({ products, pagination: { page, page_size, total, total_pages: Math.ceil(total / page_size) } });
  } catch (err) {
    console.error('[管理-商品列表]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建商品
router.post('/products', (req, res) => {
  try {
    const { name, description, price, stock, category_id, images, specs } = req.body;
    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ message: '名称、价格、库存为必填项' });
    }
    const imagesStr = JSON.stringify(images || []);
    const specsStr = JSON.stringify(specs || {});
    const id = runAndGetId(
      'INSERT INTO products (name, description, price, stock, category_id, images, specs) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, description || '', parseFloat(price), parseInt(stock), category_id || null, imagesStr, specsStr]
    );
    saveDatabase();
    res.status(201).json({ message: '创建成功', id });
  } catch (err) {
    console.error('[创建商品]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新商品
router.put('/products/:id', (req, res) => {
  try {
    const product = queryOne('SELECT id FROM products WHERE id = ?', [parseInt(req.params.id)]);
    if (!product) return res.status(404).json({ message: '商品不存在' });

    const { name, description, price, stock, category_id, images, specs, status } = req.body;
    const imagesStr = images ? JSON.stringify(images) : undefined;
    const specsStr = specs ? JSON.stringify(specs) : undefined;

    let updates = [];
    let params = [];
    if (name !== undefined) { updates.push('name = ?'); params.push(name); }
    if (description !== undefined) { updates.push('description = ?'); params.push(description); }
    if (price !== undefined) { updates.push('price = ?'); params.push(parseFloat(price)); }
    if (stock !== undefined) { updates.push('stock = ?'); params.push(parseInt(stock)); }
    if (category_id !== undefined) { updates.push('category_id = ?'); params.push(category_id); }
    if (imagesStr !== undefined) { updates.push('images = ?'); params.push(imagesStr); }
    if (specsStr !== undefined) { updates.push('specs = ?'); params.push(specsStr); }
    if (status !== undefined) { updates.push('status = ?'); params.push(status); }

    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      params.push(parseInt(req.params.id));
      run(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, params);
      saveDatabase();
    }
    res.json({ message: '更新成功' });
  } catch (err) {
    console.error('[更新商品]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除商品
router.delete('/products/:id', (req, res) => {
  try {
    run('DELETE FROM products WHERE id = ?', [parseInt(req.params.id)]);
    saveDatabase();
    res.json({ message: '删除成功' });
  } catch (err) {
    console.error('[删除商品]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 订单列表（管理端）
router.get('/orders', (req, res) => {
  try {
    let { page = 1, page_size = 20, status } = req.query;
    page = Math.max(1, parseInt(page));
    page_size = Math.min(100, parseInt(page_size));
    const offset = (page - 1) * page_size;

    let where = ['1=1'];
    let params = [];
    if (status) { where.push('o.status = ?'); params.push(status); }

    const countRow = queryOne(`SELECT COUNT(*) as total FROM orders o WHERE ${where.join(' AND ')}`, params);
    const total = countRow?.total || 0;

    const orders = queryAll(
      `SELECT o.*, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id
       WHERE ${where.join(' AND ')} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [...params, page_size, offset]
    );

    // 加载订单明细
    for (const order of orders) {
      order.items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    }

    res.json({ orders, pagination: { page, page_size, total, total_pages: Math.ceil(total / page_size) } });
  } catch (err) {
    console.error('[管理-订单列表]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 修改订单状态
router.put('/orders/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: '无效的状态值' });
    }

    const order = queryOne('SELECT * FROM orders WHERE id = ?', [parseInt(req.params.id)]);
    if (!order) return res.status(404).json({ message: '订单不存在' });

    // 取消订单时恢复库存
    if (status === 'cancelled' && order.status !== 'cancelled') {
      const items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      for (const item of items) {
        run('UPDATE products SET stock = stock + ?, sales = MAX(0, sales - ?) WHERE id = ?', [item.quantity, item.quantity, item.product_id]);
      }
    }

    run('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, order.id]);
    saveDatabase();
    res.json({ message: '状态更新成功' });
  } catch (err) {
    console.error('[更新订单状态]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 用户列表
router.get('/users', (req, res) => {
  try {
    let { page = 1, page_size = 20 } = req.query;
    page = Math.max(1, parseInt(page));
    page_size = Math.min(100, parseInt(page_size));
    const offset = (page - 1) * page_size;

    const countRow = queryOne('SELECT COUNT(*) as total FROM users');
    const total = countRow?.total || 0;

    const users = queryAll(
      'SELECT id, username, email, phone, role, created_at FROM users ORDER BY id ASC LIMIT ? OFFSET ?',
      [page_size, offset]
    );

    res.json({ users, pagination: { page, page_size, total, total_pages: Math.ceil(total / page_size) } });
  } catch (err) {
    console.error('[管理-用户列表]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
