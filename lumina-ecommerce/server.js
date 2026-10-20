/* ==========================================
   LUMINA SERVER - NODE.JS & MYSQL BACKEND
   ========================================== */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');

const PORT = 3000;

// --- DATABASE CONFIGURATION ---
// Adjust user/password here to match your local MySQL configuration
const dbConfig = {
  host: 'localhost',
  user: 'your username',
  password: 'your_password_here', // user-provided local MySQL password
  database: 'lumina_db'
};

// --- LOCAL JSON DATABASE SIMULATOR (FALLBACK) ---
const DB_DIR = path.join(__dirname, 'db');

const readTable = (table) => {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const file = path.join(DB_DIR, `${table}.json`);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify([]));
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return [];
  }
};

const writeTable = (table, data) => {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(path.join(DB_DIR, `${table}.json`), JSON.stringify(data, null, 2));
};

function executeJsonQuery(sql, params) {
  const normalized = sql.replace(/\s+/g, ' ').trim();

  if (normalized.startsWith('CREATE TABLE')) {
    const tableName = normalized.match(/CREATE TABLE IF NOT EXISTS (\w+)/)?.[1];
    if (tableName) {
      readTable(tableName); // Ensure file exists
    }
    return [ { affectedRows: 0 } ];
  }

  if (normalized.includes('SELECT username FROM users WHERE username = ?')) {
    const users = readTable('users');
    const filtered = users.filter(u => u.username === params[0]).map(u => ({ username: u.username }));
    return [ filtered ];
  }

  if (normalized.includes('SELECT * FROM users WHERE username = ?')) {
    const users = readTable('users');
    const filtered = users.filter(u => u.username === params[0]);
    return [ filtered ];
  }

  if (normalized.includes('SELECT * FROM orders WHERE username = ?')) {
    const orders = readTable('orders');
    const filtered = orders.filter(o => o.username === params[0]);
    // Sort by date DESC
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    return [ filtered ];
  }

  if (normalized.includes('SELECT * FROM order_items WHERE order_id = ?')) {
    const items = readTable('order_items');
    const filtered = items.filter(i => i.order_id === params[0]);
    return [ filtered ];
  }

  if (normalized.includes('INSERT INTO users')) {
    // id, username, email, password
    const users = readTable('users');
    users.push({
      id: params[0],
      username: params[1],
      email: params[2],
      password: params[3]
    });
    writeTable('users', users);
    return [ { affectedRows: 1 } ];
  }

  if (normalized.includes('INSERT INTO orders')) {
    // order_id, username, date, total, status
    const orders = readTable('orders');
    orders.push({
      order_id: params[0],
      username: params[1],
      date: params[2],
      total: params[3],
      status: params[4]
    });
    writeTable('orders', orders);
    return [ { affectedRows: 1 } ];
  }

  if (normalized.includes('INSERT INTO order_items')) {
    // order_id, product_id, title, price, qty, image
    const items = readTable('order_items');
    items.push({
      order_id: params[0],
      product_id: params[1],
      title: params[2],
      price: params[3],
      qty: params[4],
      image: params[5]
    });
    writeTable('order_items', items);
    return [ { affectedRows: 1 } ];
  }

  throw new Error(`Unsupported local JSON query: ${sql}`);
}

class LocalPool {
  async query(sql, params) {
    return executeJsonQuery(sql, params);
  }
  async getConnection() {
    return new LocalConnection();
  }
}

class LocalConnection {
  async query(sql, params) {
    return executeJsonQuery(sql, params);
  }
  async beginTransaction() {
    // No-op for JSON file DB
  }
  async commit() {
    // No-op for JSON file DB
  }
  async rollback() {
    // No-op for JSON file DB
  }
  release() {
    // No-op
  }
}

let pool = null;

// Memory map to track active user sessions: token -> username
const activeSessions = {};

// Helper: Hash password
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// Helper: Parse Request Body
const parseBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
};

// Auto-Initialize MySQL Database and Tables
async function initDatabase() {
  try {
    // 1. Establish connection to check/create the database itself
    const tempConnection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password
    });
    
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await tempConnection.end();

    // 2. Initialize the main Connection Pool
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(` MySQL Connection Pool initialized successfully.`);

    // 3. Create tables
    const conn = await pool.getConnection();
    try {
      // Users table
      await conn.query(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(36) PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password VARCHAR(64) NOT NULL
        )
      `);

      // Orders table
      await conn.query(`
        CREATE TABLE IF NOT EXISTS orders (
          order_id VARCHAR(10) PRIMARY KEY,
          username VARCHAR(50) NOT NULL,
          date DATE NOT NULL,
          total DECIMAL(10, 2) NOT NULL,
          status VARCHAR(20) NOT NULL
        )
      `);

      // Order items table
      await conn.query(`
        CREATE TABLE IF NOT EXISTS order_items (
          id INT AUTO_INCREMENT PRIMARY KEY,
          order_id VARCHAR(10) NOT NULL,
          product_id VARCHAR(50) NOT NULL,
          title VARCHAR(100) NOT NULL,
          price DECIMAL(10, 2) NOT NULL,
          qty INT NOT NULL,
          image VARCHAR(255) NOT NULL,
          FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
        )
      `);
      console.log(` Database tables verified and initialized.`);
    } finally {
      conn.release();
    }

  } catch (err) {
    console.error(`==================================================`);
    console.error(` WARNING: FAILED TO CONNECT TO MYSQL DATABASE!`);
    console.error(` Details: ${err.message}`);
    console.error(` Falling back to local JSON database mode (db/*.json).`);
    console.error(`==================================================`);
    pool = new LocalPool();
  }
}

// Hardcoded premium inventory products
const products = [
  {
    id: "aura-lamp",
    title: "Lumina Aura Smart Lamp",
    description: "Smart ambient lighting that matches your display colors and syncs with your music.",
    price: 129.00,
    category: "Lighting",
    image: "assets/lumina_aura_lamp.png"
  },
  {
    id: "matrix-keyboard",
    title: "Lumina Matrix Keyboard",
    description: "Low-profile mechanical keyboard with custom RGB presets, hot-swappable switches, and quiet acoustics.",
    price: 189.00,
    category: "Peripherals",
    image: "assets/lumina_cyber_keyboard.png"
  },
  {
    id: "portal-headphones",
    title: "Lumina Portal Headphones",
    description: "Over-ear spatial audio headset with active hybrid noise cancellation and high-fidelity drivers.",
    price: 249.00,
    category: "Audio",
    image: "assets/lumina_spatial_audio.png"
  },
  {
    id: "prism-lightbar",
    title: "Lumina Prism Light Bar",
    description: "Asymmetrical screen lightbar casting zero reflection on screen while flooding workspace with soft light.",
    price: 89.00,
    category: "Lighting",
    image: "assets/lumina_ambient_bar.png"
  }
];

// Content-type router for static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// Main Request Router
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method;

  // --- ENABLE CORS HEADERS ---
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Make sure Database Pool is initialized before handling requests
  if (!pool) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: "Database server initializing. Try again shortly." }));
    return;
  }

  // --- API ROUTING GATES ---
  
  // POST /api/auth/register
  if (method === 'POST' && url.pathname === '/api/auth/register') {
    try {
      const { username, email, password } = await parseBody(req);
      if (!username || !email || !password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "All fields are required." }));
        return;
      }

      // Check duplicate usernames
      const [existingUsers] = await pool.query('SELECT username FROM users WHERE username = ?', [username]);
      if (existingUsers.length > 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Username is already taken." }));
        return;
      }

      const userId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);
      const hashedPassword = hashPassword(password);

      await pool.query(
        'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)',
        [userId, username, email, hashedPassword]
      );

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Registration successful. You can log in now." }));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Server database registry fault." }));
    }
    return;
  }

  // POST /api/auth/login
  if (method === 'POST' && url.pathname === '/api/auth/login') {
    try {
      const { username, password } = await parseBody(req);
      if (!username || !password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Username and password are required." }));
        return;
      }

      const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
      const user = users[0];

      if (!user || user.password !== hashPassword(password)) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Invalid credentials." }));
        return;
      }

      const token = crypto.randomBytes(24).toString('hex');
      activeSessions[token] = user.username;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ token, username: user.username, email: user.email }));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Server database login fault." }));
    }
    return;
  }

  // GET /api/products
  if (method === 'GET' && url.pathname === '/api/products') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(products));
    return;
  }

  // GET /api/orders
  if (method === 'GET' && url.pathname === '/api/orders') {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token || !activeSessions[token]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Unauthorized. Please log in." }));
      return;
    }

    try {
      const username = activeSessions[token];
      const [orders] = await pool.query('SELECT * FROM orders WHERE username = ? ORDER BY date DESC', [username]);

      // Fetch child order items for each order
      const ordersWithItems = await Promise.all(orders.map(async (order) => {
        const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.order_id]);
        return {
          orderId: order.order_id,
          date: new Date(order.date).toISOString().split('T')[0],
          total: parseFloat(order.total),
          status: order.status,
          items: items.map(item => ({
            id: item.product_id,
            title: item.title,
            price: parseFloat(item.price),
            qty: item.qty,
            image: item.image
          }))
        };
      }));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(ordersWithItems));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Failed to fetch orders." }));
    }
    return;
  }

  // POST /api/orders
  if (method === 'POST' && url.pathname === '/api/orders') {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token || !activeSessions[token]) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Unauthorized. Please log in." }));
      return;
    }

    try {
      const { items } = await parseBody(req);
      if (!items || !Array.isArray(items) || items.length === 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Cannot place order with empty cart." }));
        return;
      }

      const username = activeSessions[token];
      const orderId = `LUM-${Math.floor(1000 + Math.random() * 9000)}`;
      const date = new Date().toISOString().split('T')[0];
      const total = items.reduce((sum, item) => sum + (item.price * item.qty), 0);

      // Perform transaction block
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        
        // Insert order record
        await conn.query(
          'INSERT INTO orders (order_id, username, date, total, status) VALUES (?, ?, ?, ?, ?)',
          [orderId, username, date, total, 'processing']
        );

        // Insert items list
        for (const item of items) {
          await conn.query(
            'INSERT INTO order_items (order_id, product_id, title, price, qty, image) VALUES (?, ?, ?, ?, ?, ?)',
            [orderId, item.id, item.title, item.price, item.qty, item.image]
          );
        }

        await conn.commit();

        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ orderId, date, total, status: 'processing', items }));
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }

    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: "Database checkout execution failed." }));
    }
    return;
  }

  // POST /api/auth/logout
  if (method === 'POST' && url.pathname === '/api/auth/logout') {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token && activeSessions[token]) {
      delete activeSessions[token];
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: "Logged out." }));
    return;
  }

  // --- STATIC FILE ROUTING ---
  let filePath = path.join(__dirname, url.pathname === '/' ? 'index.html' : url.pathname);
  
  const relative = path.relative(__dirname, filePath);
  const isSafe = !relative.startsWith('..') && !path.isAbsolute(relative);
  
  if (!isSafe) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>404 File Not Found</h1>');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      res.writeHead(500);
      res.end();
    });
    stream.pipe(res);
  });
});

// Run DB Initialization, then Start Web Server
initDatabase().then(() => {
  server.listen(PORT, () => {
    console.log(`========================================`);
    console.log(` LUMINA Full-Stack Server Running Live!`);
    console.log(` Database   : MySQL (Relational Schema)`);
    console.log(` Server Port: ${PORT}`);
    console.log(` Local URL  : http://localhost:${PORT}`);
    console.log(`========================================`);
  });
});
