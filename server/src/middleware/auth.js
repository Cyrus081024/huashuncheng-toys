/**
 * JWT 鉴权中间件
 */
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'toy_ecommerce_jwt_secret_key_2024';

/**
 * 验证 JWT Token 中间件
 * 将解析后的用户信息挂载到 req.user
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: '未登录或Token已过期' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token无效或已过期' });
  }
}

/**
 * 管理员权限验证中间件
 * 需在 authenticate 之后使用
 */
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: '无管理员权限' });
}

module.exports = { authenticate, requireAdmin, JWT_SECRET };
