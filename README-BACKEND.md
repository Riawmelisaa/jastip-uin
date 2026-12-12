# Jastip UIN - Panduan Backend

## Teknologi
- Node.js + Express
- SQLite untuk menjalankan demo lokal secara cepat
- bcrypt untuk password hashing
- JWT/cookie untuk session login
- Skema MySQL tersedia di `database-mysql.sql`

## Jalankan
```powershell
cd "C:\Users\Zacky\OneDrive\Documents\All Tugas Semester 5\MPPL\jastip-uin"
npm install
npm start
```

Buka `http://localhost:3000/masuk.html`.

Database lokal tersimpan di `data/jastip.sqlite`. Database ini dibuat dan disiapkan otomatis saat server pertama kali dijalankan.

## Akun demo admin
- Username: `admin`
- Password: `admin123`

## Endpoint utama
- `POST /api/auth/register` - registrasi akun
- `POST /api/auth/login` - login pengguna
- `POST /api/auth/admin/login` - login admin
- `POST /api/auth/logout` - logout
- `GET /api/auth/me` - data sesi aktif
- `POST /api/verifications` - kirim pengajuan KTM
- `GET/PATCH /api/admin/verifications` - kelola pengajuan
- `GET/POST /api/stores` - daftar dan buat toko
- `GET/POST/PUT/DELETE /api/services` - CRUD layanan
- `GET/POST /api/orders` - pesanan
- `POST /api/orders/:id/payment` - konfirmasi pembayaran simulasi
- `PATCH /api/orders/:id/status` - ubah tahap pesanan
- `GET /api/orders/track/:number` - pelacakan pesanan
- `GET/POST /api/reviews` - ulasan

## Catatan MySQL
Karena MySQL Server belum tersedia pada perangkat saat pengembangan, backend saat ini memakai SQLite agar aplikasi langsung bisa dijalankan. Ketika MySQL/XAMPP tersedia, eksekusi `database-mysql.sql` dan integrasikan koneksi MySQL melalui mysql2 sebagai tahap migrasi produksi.
