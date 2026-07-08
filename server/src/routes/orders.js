/**
 * 订单路由 - 创建、列表、取消、确认收货
 */
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runAndGetId, run, saveDatabase } = require('../database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// 创建订单（从购物车结算）
router.post('/', (req, res) => {
  try {
    const { receiver_name, receiver_phone, receiver_address, remark } = req.body;
    if (!receiver_name || !receiver_phone || !receiver_address) {
      return res.status(400).json({ message: '请填写完整的收货信息' });
    }

    // 获取购物车商品
    const cartItems = queryAll(
      `SELECT ci.*, p.name as product_name, p.price, p.stock, p.status, p.images
       FROM cart_items ci JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ message: '购物车为空' });
    }

    // 校验商品状态和库存
    for (const item of cartItems) {
      if (item.status !== 'on') {
        return res.status(400).json({ message: `商品「${item.product_name}」已下架` });
      }
      if (item.quantity > item.stock) {
        return res.status(400).json({ message: `商品「${item.product_name}」库存不足` });
      }
    }

    // 计算总金额
    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // 生成订单号
    const orderNo = 'TOY' + Date.now() + uuidv4().slice(0, 6).toUpperCase();

    // 创建订单
    const orderId = runAndGetId(
      `INSERT INTO orders (order_no, user_id, total_amount, status, receiver_name, receiver_phone, receiver_address, remark)
       VALUES (?, ?, ?, 'pending', ?, ?, ?, ?)`,
      [orderNo, req.user.id, totalAmount, receiver_name, receiver_phone, receiver_address, remark || '']
    );

    // 创建订单明细 + 扣库存
    for (const item of cartItems) {
      run(
        `INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, product_image)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.product_name, item.price, item.quantity, (item.images || '[]')]
      );
      run('UPDATE products SET stock = stock - ?, sales = sales + ? WHERE id = ?', [item.quantity, item.quantity, item.product_id]);
    }

    // 清空购物车
    run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    saveDatabase();

    res.json({ message: '下单成功', order_id: orderId, order_no: orderNo, total_amount: totalAmount });
  } catch (err) {
    console.error('[创建订单]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 我的订单列表
router.get('/', (req, res) => {
  try {
    let { page = 1, page_size = 10, status } = req.query;
    page = Math.max(1, parseInt(page));
    page_size = Math.min(50, parseInt(page_size));
    const offset = (page - 1) * page_size;

    let where = ['o.user_id = ?'];
    let params = [req.user.id];
    if (status) { where.push('o.status = ?'); params.push(status); }

    const whereClause = 'WHERE ' + where.join(' AND ');

    const countRow = queryOne(`SELECT COUNT(*) as total FROM orders o ${whereClause}`, params);
    const total = countRow ? countRow.total : 0;

    const orders = queryAll(
      `SELECT o.* FROM orders o ${whereClause} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [...params, page_size, offset]
    );

    // 加载订单明细
    for (const order of orders) {
      const items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      order.items = items.map(item => {
        try { item.product_image = JSON.parse(item.product_image || '[]'); } catch { item.product_image = []; }
        return item;
      });
    }

    res.json({
      orders,
      pagination: { page, page_size, total, total_pages: Math.ceil(total / page_size) }
    });
  } catch (err) {
    console.error('[订单列表]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 取消订单
router.put('/:id/cancel', (req, res) => {
  try {
    const order = queryOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [parseInt(req.params.id), req.user.id]);
    if (!order) return res.status(404).json({ message: '订单不存在' });
    if (order.status !== 'pending') return res.status(400).json({ message: '仅可取消待付款订单' });

    // 恢复库存
    const items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    for (const item of items) {
      run('UPDATE products SET stock = stock + ?, sales = MAX(0, sales - ?) WHERE id = ?', [item.quantity, item.quantity, item.product_id]);
    }

    run("UPDATE orders SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [order.id]);
    saveDatabase();
    res.json({ message: '订单已取消' });
  } catch (err) {
    console.error('[取消订单]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 确认收货
router.put('/:id/complete', (req, res) => {
  try {
    const order = queryOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [parseInt(req.params.id), req.user.id]);
    if (!order) return res.status(404).json({ message: '订单不存在' });
    if (order.status !== 'shipped') return res.status(400).json({ message: '仅可确认已发货订单' });

    run("UPDATE orders SET status = 'completed', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [order.id]);
    saveDatabase();
    res.json({ message: '确认收货成功' });
  } catch (err) {
    console.error('[确认收货]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
