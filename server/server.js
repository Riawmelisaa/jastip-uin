const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET || 'jastip-uin-development-secret-change-me';

app.use(express.json({ limit: '3mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    cb(null, /^image\//.test(file.mimetype));
  }
});

function publicUser(row) {
  return row ? { id: row.id, username: row.username, role: row.role, verified: !!row.verified } : null;
}

function signUser(user) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

function auth(req, res, next) {
  const token = req.cookies?.token || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Silakan masuk terlebih dahulu.' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, username, role, verified FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(401).json({ message: 'Sesi tidak valid.' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Sesi tidak valid atau sudah kedaluwarsa.' });
  }
}

function role(...roles) {
  return (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Anda tidak memiliki akses.' });
}

function getStoreByUser(userId) {
  return db.prepare('SELECT * FROM stores WHERE user_id = ?').get(userId);
}

function orderNumber() {
  return '#ORD-' + Date.now().toString().slice(-8);
}

// Seed admin demo agar halaman admin bisa diuji.
const admin = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!admin) {
  db.prepare('INSERT INTO users (username,password_hash,role,verified) VALUES (?,?,?,?)')
    .run('admin', bcrypt.hashSync('admin123', 10), 'admin', 1);
}

app.post('/api/auth/register', (req, res) => {
  const { username, password, role: requestedRole } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username dan kata sandi wajib diisi.' });
  if (!/^([a-zA-Z0-9_.]){3,20}$/.test(username)) return res.status(400).json({ message: 'Username harus 3–20 karakter.' });
  if (password.length < 6) return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
  if (!['pembeli', 'penjual'].includes(requestedRole)) return res.status(400).json({ message: 'Jenis akun tidak valid.' });
  if (db.prepare('SELECT id FROM users WHERE lower(username) = lower(?)').get(username)) {
    return res.status(409).json({ message: 'Nama pengguna sudah digunakan.' });
  }
  const info = db.prepare('INSERT INTO users (username,password_hash,role,verified) VALUES (?,?,?,0)').run(username, bcrypt.hashSync(password, 10), requestedRole);
  const user = db.prepare('SELECT id, username, role, verified FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ message: 'Akun berhasil dibuat.', user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username dan kata sandi wajib diisi.' });
  const user = db.prepare('SELECT * FROM users WHERE lower(username) = lower(?)').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ message: 'Nama pengguna atau kata sandi salah.' });
  const token = signUser(user);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ message: 'Login berhasil.', token, user: publicUser(user) });
});

app.post('/api/auth/admin/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE lower(username)=lower(?) AND role='admin'").get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ message: 'Kredensial admin salah.' });
  const token = signUser(user);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ message: 'Login admin berhasil.', token, user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logout berhasil.' });
});

app.get('/api/auth/me', auth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.post('/api/verifications', auth, upload.single('ktm'), (req, res) => {
  const nama = String(req.body.nama || '').trim();
  const nim = String(req.body.nim || '').trim();
  if (!nama || !/^\d+$/.test(nim)) return res.status(400).json({ message: 'Nama dan NIM valid wajib diisi.' });
  const ktmFile = req.file ? '/uploads/' + req.file.filename : null;
  const existing = db.prepare('SELECT * FROM verification_requests WHERE user_id = ?').get(req.user.id);
  if (existing && existing.status === 'Menunggu verifikasi') return res.status(409).json({ message: 'Pengajuan masih menunggu verifikasi.' });
  if (existing) {
    db.prepare("UPDATE verification_requests SET nama=?, nim=?, ktm_file=COALESCE(?,ktm_file), status='Menunggu verifikasi', catatan=NULL WHERE user_id=?")
      .run(nama, nim, ktmFile, req.user.id);
  } else {
    if (!req.file) return res.status(400).json({ message: 'Foto KTM wajib diunggah.' });
    db.prepare('INSERT INTO verification_requests (user_id,nama,nim,ktm_file) VALUES (?,?,?,?)').run(req.user.id, nama, nim, ktmFile);
  }
  res.status(201).json({ message: 'Pengajuan verifikasi dikirim.' });
});

app.get('/api/verifications/me', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM verification_requests WHERE user_id = ?').get(req.user.id) || null);
});

app.get('/api/admin/verifications', auth, role('admin'), (req, res) => {
  const rows = db.prepare(`SELECT v.*, u.username, u.verified FROM verification_requests v JOIN users u ON u.id=v.user_id ORDER BY v.id DESC`).all();
  res.json(rows);
});

app.patch('/api/admin/verifications/:id', auth, role('admin'), (req, res) => {
  const { status, catatan } = req.body;
  if (!['Terverifikasi', 'Ditolak'].includes(status)) return res.status(400).json({ message: 'Status tidak valid.' });
  const request = db.prepare('SELECT * FROM verification_requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
  db.prepare('UPDATE verification_requests SET status=?, catatan=? WHERE id=?').run(status, catatan || null, request.id);
  db.prepare('UPDATE users SET verified=? WHERE id=?').run(status === 'Terverifikasi' ? 1 : 0, request.user_id);
  res.json({ message: 'Status pengajuan diperbarui.' });
});

app.get('/api/stores/me', auth, role('penjual'), (req, res) => {
  res.json(getStoreByUser(req.user.id) || null);
});

app.post('/api/stores', auth, role('penjual'), (req, res) => {
  const { nama, kategori, deskripsi, lokasi, whatsapp } = req.body;
  if (!nama || !kategori) return res.status(400).json({ message: 'Nama dan kategori toko wajib diisi.' });
  const existing = getStoreByUser(req.user.id);
  if (existing) {
    db.prepare('UPDATE stores SET nama=?, kategori=?, deskripsi=?, lokasi=?, whatsapp=? WHERE id=?').run(nama, kategori, deskripsi || '', lokasi || '', whatsapp || '', existing.id);
  } else {
    db.prepare('INSERT INTO stores (user_id,nama,kategori,deskripsi,lokasi,whatsapp) VALUES (?,?,?,?,?,?)').run(req.user.id, nama, kategori, deskripsi || '', lokasi || '', whatsapp || '');
  }
  res.status(existing ? 200 : 201).json(getStoreByUser(req.user.id));
});

app.get('/api/stores', (req, res) => {
  const rows = db.prepare(`SELECT s.*, u.username FROM stores s JOIN users u ON u.id=s.user_id WHERE s.active=1 AND u.verified=1`).all();
  res.json(rows);
});

app.get('/api/stores/:id', (req, res) => {
  const store = db.prepare(`SELECT s.*, u.username FROM stores s JOIN users u ON u.id=s.user_id WHERE s.id=?`).get(req.params.id);
  if (!store) return res.status(404).json({ message: 'Toko tidak ditemukan.' });
  res.json(store);
});

app.get('/api/services', (req, res) => {
  const rows = db.prepare(`SELECT sv.*, s.nama AS store_name, s.user_id FROM services sv JOIN stores s ON s.id=sv.store_id WHERE sv.active=1 AND s.active=1`).all();
  res.json(rows);
});

app.get('/api/stores/:id/services', (req, res) => {
  res.json(db.prepare('SELECT * FROM services WHERE store_id=? AND active=1').all(req.params.id));
});

app.post('/api/services', auth, role('penjual'), (req, res) => {
  const store = getStoreByUser(req.user.id);
  if (!store) return res.status(400).json({ message: 'Buat toko terlebih dahulu.' });
  const { nama, kategori, deskripsi, harga } = req.body;
  const price = Number(harga);
  if (!nama || !kategori || !Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Data layanan tidak valid.' });
  const info = db.prepare('INSERT INTO services (store_id,nama,kategori,deskripsi,harga) VALUES (?,?,?,?,?)').run(store.id, nama, kategori, deskripsi || '', price);
  res.status(201).json(db.prepare('SELECT * FROM services WHERE id=?').get(info.lastInsertRowid));
});

app.put('/api/services/:id', auth, role('penjual'), (req, res) => {
  const store = getStoreByUser(req.user.id);
  const service = db.prepare('SELECT * FROM services WHERE id=?').get(req.params.id);
  if (!store || !service || service.store_id !== store.id) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
  const nama = req.body.nama ?? service.nama;
  const kategori = req.body.kategori ?? service.kategori;
  const deskripsi = req.body.deskripsi ?? service.deskripsi;
  const harga = req.body.harga === undefined ? service.harga : Number(req.body.harga);
  db.prepare('UPDATE services SET nama=?, kategori=?, deskripsi=?, harga=? WHERE id=?').run(nama, kategori, deskripsi, harga, service.id);
  res.json(db.prepare('SELECT * FROM services WHERE id=?').get(service.id));
});

app.delete('/api/services/:id', auth, role('penjual'), (req, res) => {
  const store = getStoreByUser(req.user.id);
  const service = db.prepare('SELECT * FROM services WHERE id=?').get(req.params.id);
  if (!store || !service || service.store_id !== store.id) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
  db.prepare('UPDATE services SET active=0 WHERE id=?').run(service.id);
  res.json({ message: 'Layanan dihapus.' });
});

app.get('/api/orders/me', auth, (req, res) => {
  res.json(db.prepare(`SELECT o.*, s.nama AS store_name FROM orders o JOIN stores s ON s.id=o.store_id WHERE o.buyer_id=? ORDER BY o.id DESC`).all(req.user.id));
});

app.get('/api/orders/seller', auth, role('penjual'), (req, res) => {
  const store = getStoreByUser(req.user.id);
  if (!store) return res.json([]);
  res.json(db.prepare(`SELECT o.*, u.username AS buyer_name FROM orders o JOIN users u ON u.id=o.buyer_id WHERE o.store_id=? ORDER BY o.id DESC`).all(store.id));
});

app.post('/api/orders', auth, role('pembeli', 'penjual'), (req, res) => {
  const service = db.prepare('SELECT * FROM services WHERE id=? AND active=1').get(req.body.service_id);
  if (!service) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
  const store = db.prepare('SELECT * FROM stores WHERE id=?').get(service.store_id);
  const number = orderNumber();
  const info = db.prepare(`INSERT INTO orders (order_number,buyer_id,store_id,service_id,item,total,status,stage) VALUES (?,?,?,?,?,?,?,?)`)
    .run(number, req.user.id, store.id, service.id, service.nama, service.harga, 'Menunggu pembayaran', 0);
  res.status(201).json(db.prepare('SELECT * FROM orders WHERE id=?').get(info.lastInsertRowid));
});

app.post('/api/orders/:id/payment', auth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  if (!order || order.buyer_id !== req.user.id) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
  db.prepare("UPDATE orders SET status='Pembayaran berhasil (simulasi)', stage=1 WHERE id=?").run(order.id);
  res.json(db.prepare('SELECT * FROM orders WHERE id=?').get(order.id));
});

app.patch('/api/orders/:id/status', auth, role('penjual'), (req, res) => {
  const store = getStoreByUser(req.user.id);
  const order = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  if (!store || !order || order.store_id !== store.id) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
  const stage = Number(req.body.stage);
  const labels = ['Pesanan dibuat', 'Pembayaran dikonfirmasi', 'Sedang diproses', 'Siap diambil', 'Selesai'];
  if (!Number.isInteger(stage) || stage < 0 || stage > 4) return res.status(400).json({ message: 'Tahap pesanan tidak valid.' });
  db.prepare('UPDATE orders SET stage=?, status=? WHERE id=?').run(stage, labels[stage], order.id);
  res.json(db.prepare('SELECT * FROM orders WHERE id=?').get(order.id));
});

app.get('/api/orders/track/:number', auth, (req, res) => {
  const number = '#' + String(req.params.number).replace(/^#/, '').toUpperCase();
  const order = db.prepare(`SELECT o.*, s.nama AS store_name FROM orders o JOIN stores s ON s.id=o.store_id WHERE o.order_number=?`).get(number);
  if (!order) return res.status(404).json({ message: 'Nomor pesanan tidak ditemukan.' });
  if (req.user.role !== 'admin' && order.buyer_id !== req.user.id) {
    const store = getStoreByUser(req.user.id);
    if (!store || store.id !== order.store_id) return res.status(403).json({ message: 'Anda tidak memiliki akses ke pesanan ini.' });
  }
  res.json(order);
});

app.get('/api/reviews/store/:storeId', (req, res) => {
  res.json(db.prepare(`SELECT r.*, u.username FROM reviews r JOIN users u ON u.id=r.user_id WHERE r.store_id=? ORDER BY r.id DESC`).all(req.params.storeId));
});

app.post('/api/reviews', auth, role('pembeli'), (req, res) => {
  const { order_id, rating, komentar } = req.body;
  const order = db.prepare('SELECT * FROM orders WHERE id=? AND buyer_id=?').get(order_id, req.user.id);
  if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
  if (order.stage !== 4) return res.status(400).json({ message: 'Ulasan hanya bisa diberikan setelah pesanan selesai.' });
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) return res.status(400).json({ message: 'Rating harus 1–5.' });
  if (!String(komentar || '').trim()) return res.status(400).json({ message: 'Komentar wajib diisi.' });
  try {
    db.prepare('INSERT INTO reviews (order_id,user_id,store_id,rating,komentar) VALUES (?,?,?,?,?)')
      .run(order.id, req.user.id, order.store_id, Number(rating), String(komentar).trim());
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) return res.status(409).json({ message: 'Pesanan ini sudah diulas.' });
    throw error;
  }
  res.status(201).json({ message: 'Ulasan berhasil dikirim.' });
});

app.get('/api/admin/stats', auth, role('admin'), (req, res) => {
  res.json({
    users: db.prepare('SELECT COUNT(*) count FROM users').get().count,
    pending: db.prepare("SELECT COUNT(*) count FROM verification_requests WHERE status='Menunggu verifikasi'").get().count,
    orders: db.prepare('SELECT COUNT(*) count FROM orders').get().count
  });
});

app.get('/api/admin/orders', auth, role('admin'), (req, res) => {
  res.json(db.prepare(`SELECT o.*, u.username AS buyer_name, s.nama AS store_name FROM orders o JOIN users u ON u.id=o.buyer_id JOIN stores s ON s.id=o.store_id ORDER BY o.id DESC`).all());
});

app.get('/', (req, res) => {
  const token = req.cookies?.token;
  if (!token) return res.redirect('/masuk.html');
  try {
    jwt.verify(token, JWT_SECRET);
    res.redirect('/index.html');
  } catch {
    res.clearCookie('token');
    res.redirect('/masuk.html');
  }
});

app.use(express.static(path.join(__dirname, '..')));
app.get('*splat', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Jastip UIN berjalan di http://localhost:${PORT}`);
});
