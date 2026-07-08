# 玩趣玩具电商平台

一个基于前后端分离架构的玩具厂商电商平台，主营玩具遥控车和吸塑产品，包含完整的用户端和管理后台功能。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + TypeScript + Vite + React Router |
| 后端 | Node.js + Express + better-sqlite3 |
| 鉴权 | bcrypt + JWT |
| 构建 | Vite (前端) / 直接运行 (后端) |

## 项目结构

```
ecommerce-platform/
├── client/                 # 前端 React 项目
│   ├── src/
│   │   ├── components/     # 公共组件 (Header/Footer/ProductCard/Banner/Pagination)
│   │   ├── pages/          # 页面组件
│   │   │   ├── admin/      # 管理后台 (Dashboard/Products/Orders/Users)
│   │   │   ├── HomePage.tsx
│   │   │   ├── ProductsPage.tsx
│   │   │   ├── ProductDetailPage.tsx
│   │   │   ├── CartPage.tsx
│   │   │   ├── CheckoutPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── OrdersPage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── services/api.ts # API 请求封装
│   │   ├── context/        # React Context (Auth/Cart)
│   │   └── styles/         # 全局样式
│   ├── package.json
│   └── vite.config.ts
├── server/                 # 后端 Express 项目
│   ├── src/
│   │   ├── index.js        # Express 主入口
│   │   ├── database.js     # SQLite 数据库初始化与连接池
│   │   ├── middleware/      # 中间件 (auth.js JWT鉴权)
│   │   ├── routes/         # API 路由
│   │   │   ├── auth.js     # 用户注册/登录/个人信息
│   │   │   ├── products.js # 商品列表/详情/推荐/搜索
│   │   │   ├── cart.js     # 购物车管理
│   │   │   ├── orders.js   # 订单管理
│   │   │   ├── admin.js    # 管理后台接口
│   │   │   └── upload.js   # 文件上传
│   │   └── seed/           # 种子数据
│   │       └── seed.js     # 自动初始化分类+示例商品+管理员账号
│   ├── package.json
│   └── .env
└── README.md
```

## 功能模块

### 前台 (用户端)
- **用户系统**：注册、登录、JWT 鉴权、个人信息管理
- **商品展示**：首页轮播、分类筛选（玩具遥控车 / 吸塑产品）、排序、搜索、分页
- **商品详情**：规格展示、库存显示、销量统计
- **购物车**：添加/删除/修改数量、实时计算总价
- **下单支付**：填写收货信息、创建订单
- **订单管理**：订单列表、状态筛选、取消订单、确认收货

### 后台 (管理端)
- **仪表盘**：用户数/商品数/订单数/营收统计、最近订单
- **商品管理**：添加/编辑/删除商品、上下架
- **订单管理**：订单列表、状态流转（确认付款→发货→完成）
- **用户管理**：用户列表查看

## 快速启动

### 环境要求

- Node.js >= 16.0
- npm >= 8.0

### 1. 安装依赖

```bash
# 后端
cd server
npm install

# 前端
cd ../client
npm install
```

### 2. 启动后端

```bash
cd server
npm start
```

后端默认运行在 `http://localhost:3001`，首次启动自动创建 SQLite 数据库、建表并插入示例数据（16 款商品、2 个分类、1 个管理员账号）。

### 3. 启动前端

```bash
cd client
npm run dev
```

前端默认运行在 `http://localhost:5173`，API 请求自动代理到 `http://localhost:3001`。

### 4. 访问

- 前台：`http://localhost:5173`
- 管理后台：`http://localhost:5173/admin`
- 管理员演示账号：`admin` / `admin123`

## API 接口

### 用户认证 (`/api/auth`)
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录 |
| GET | /api/auth/profile | 获取个人信息 |
| PUT | /api/auth/profile | 更新个人信息 |

### 商品 (`/api/products`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/products | 商品列表（支持分页/分类/排序/搜索） |
| GET | /api/products/hot | 热销商品 |
| GET | /api/products/:id | 商品详情 |

### 购物车 (`/api/cart`) - 需登录
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/cart | 购物车列表 |
| POST | /api/cart | 添加商品 |
| PUT | /api/cart/:id | 修改数量 |
| DELETE | /api/cart/:id | 删除商品 |
| DELETE | /api/cart | 清空购物车 |

### 订单 (`/api/orders`) - 需登录
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/orders | 创建订单 |
| GET | /api/orders | 我的订单 |
| GET | /api/orders/:id | 订单详情 |
| PUT | /api/orders/:id/cancel | 取消订单 |
| PUT | /api/orders/:id/complete | 确认收货 |

### 管理后台 (`/api/admin`) - 需管理员
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/admin/dashboard | 仪表盘统计 |
| GET/POST | /api/admin/products | 商品列表/创建 |
| PUT/DELETE | /api/admin/products/:id | 更新/删除商品 |
| GET | /api/admin/orders | 订单列表 |
| PUT | /api/admin/orders/:id/status | 修改订单状态 |
| GET | /api/admin/users | 用户列表 |

## 数据库

使用 SQLite，数据库文件自动创建在 `server/data/ecommerce.db`。

### 数据表
- `users` - 用户表
- `categories` - 商品分类表
- `products` - 商品表
- `cart_items` - 购物车表
- `orders` - 订单表
- `order_items` - 订单明细表

## 环境变量

在 `server/.env` 中配置：

```
PORT=3001
JWT_SECRET=your-secret-key-change-in-production
DB_PATH=./data/ecommerce.db
UPLOAD_DIR=./uploads
```

## 部署建议

### 生产环境
1. 修改 `JWT_SECRET` 为强随机字符串
2. 前端构建：`cd client && npm run build`，产出在 `client/dist`
3. 将 `client/dist` 静态资源挂载到 Express：
   - 在 `server/src/index.js` 中已预留 `express.static('../client/dist')`
   - 生产模式下取消注释即可
4. 使用 PM2 或 Docker 启动后端
5. 配置 Nginx 反向代理（可选）

### 公网部署
- 推荐方案：购买云服务器（阿里云/腾讯云），使用 Nginx 反向代理
- 或使用 Vercel（前端）+ Render/Railway（后端）免费部署方案
- 数据库：生产环境建议迁移到 MySQL/PostgreSQL

## 许可证

MIT
