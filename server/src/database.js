/**
 * 数据库初始化模块
 * 使用 sql.js (纯 JavaScript SQLite) 避免原生编译问题
 */
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

// 数据库文件路径
const DB_PATH = path.join(__dirname, '..', 'data', 'ecommerce.db');

// 确保 data 目录存在
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db = null; // SQL.js 数据库实例（同步），需要 initSqlJs 后赋值

/**
 * 获取数据库实例（返回 sql.js wrapper）
 */
function getDB() {
  if (!db) throw new Error('数据库未初始化，请先调用 initDatabase()');
  return db;
}

/**
 * 运行 SQL 语句，返回 this（链式调用）
 */
function run(sql, params = []) {
  const db = getDB();
  db.run(sql, params);
  return { lastID: -1 }; // sql.js 的 run 不直接返回 lastID
}

/**
 * 准备语句并执行 run，返回 lastID
 */
function runAndGetId(sql, params = []) {
  const dbInst = getDB();
  dbInst.run(sql, params);
  // sql.js - 用 lastInsertRowId 获取
  const stmt = dbInst.prepare('SELECT last_insert_rowid() as id');
  stmt.bind([]);
  let id = -1;
  if (stmt.step()) {
    const row = stmt.getAsObject();
    id = row.id;
  }
  stmt.free();
  return id;
}

/**
 * 执行查询，返回所有行（对象数组）
 */
function queryAll(sql, params = []) {
  const dbInst = getDB();
  const stmt = dbInst.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

/**
 * 执行查询，返回第一行或 null
 */
function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * 执行 exec（多条语句）
 */
function exec(sql) {
  const dbInst = getDB();
  dbInst.run(sql);
}

/**
 * 保存数据库到文件
 */
function saveDatabase() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

/**
 * 初始化数据库表结构
 */
async function initDatabase() {
  const SQL = await initSqlJs();

  // 如果数据库文件存在，直接加载；否则创建新的
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // 建表（幂等，使用 CREATE TABLE IF NOT EXISTS）
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      price REAL NOT NULL CHECK(price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
      category_id INTEGER,
      images TEXT DEFAULT '[]',
      specs TEXT DEFAULT '{}',
      status TEXT DEFAULT 'on' CHECK(status IN ('on', 'off')),
      sales INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity > 0),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'paid', 'shipped', 'completed', 'cancelled')),
      receiver_name TEXT DEFAULT '',
      receiver_phone TEXT DEFAULT '',
      receiver_address TEXT DEFAULT '',
      remark TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      product_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      product_image TEXT DEFAULT '',
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )
  `);

  saveDatabase();
  console.log('[数据库] 表结构初始化完成');
}

module.exports = { initDatabase, getDB, queryAll, queryOne, run, runAndGetId, exec, saveDatabase };
