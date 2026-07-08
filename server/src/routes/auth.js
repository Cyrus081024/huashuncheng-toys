/**
 * 用户认证路由 - 注册、登录、个人信息
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { queryOne, runAndGetId, run, saveDatabase } = require('../database');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// 用户注册
router.post('/register', (req, res) => {
  try {
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({ message: '用户名、密码和邮箱为必填项' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: '密码长度不能少于6位' });
    }

    const existing = queryOne('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing) {
      return res.status(409).json({ message: '用户名或邮箱已被注册' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newId = runAndGetId('INSERT INTO users (username, password, email) VALUES (?, ?, ?)', [username, hashedPassword, email]);
    saveDatabase();

    const token = jwt.sign(
      { id: newId, username, email, role: 'user' },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: '注册成功',
      token,
      user: { id: newId, username, email, role: 'user' }
    });
  } catch (err) {
    console.error('[注册]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 用户登录
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码为必填项' });
    }

    const user = queryOne('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: '登录成功',
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role, phone: user.phone, avatar: user.avatar }
    });
  } catch (err) {
    console.error('[登录]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取当前用户信息
router.get('/profile', authenticate, (req, res) => {
  try {
    const user = queryOne('SELECT id, username, email, phone, avatar, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    res.json({ user });
  } catch (err) {
    console.error('[个人信息]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新个人信息
router.put('/profile', authenticate, (req, res) => {
  try {
    const { phone, email, avatar } = req.body;

    if (email) {
      const dup = queryOne('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
      if (dup) return res.status(409).json({ message: '邮箱已被占用' });
    }

    run(
      `UPDATE users SET phone = COALESCE(?, phone), email = COALESCE(?, email), avatar = COALESCE(?, avatar), updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [phone || null, email || null, avatar || null, req.user.id]
    );
    saveDatabase();

    const user = queryOne('SELECT id, username, email, phone, avatar, role FROM users WHERE id = ?', [req.user.id]);
    res.json({ message: '更新成功', user });
  } catch (err) {
    console.error('[更新信息]', err.message);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
