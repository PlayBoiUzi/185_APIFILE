# Praktikum 12 - Comic Catalog API

REST API menggunakan Express, PostgreSQL, Sequelize, JWT, bcrypt, dan Multer.

## Menjalankan

1. Buat database PostgreSQL bernama `praktikum_12`.
2. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi database dan ganti `JWT_SECRET`.
3. Jalankan `npm run dev` untuk development atau `npm start`.

Tabel akan dibuat/diperbarui otomatis saat server mulai. `sequelize.sync({ alter: true })` sesuai untuk latihan lokal; gunakan migration untuk deployment.

## Endpoint

| Method | Path | Auth | Kegunaan |
|---|---|---|---|
| POST | `/api/register` | Tidak | Registrasi akun |
| POST | `/api/login` | Tidak | Login dan menerima JWT |
| GET/POST | `/api/authors` | Bearer JWT | Daftar/buat penulis |
| GET/PUT/DELETE | `/api/authors/:id` | Bearer JWT | Detail/perbarui/hapus penulis |
| GET/POST | `/api/genres` | Bearer JWT | Daftar/buat genre |
| GET/PUT/DELETE | `/api/genres/:id` | Bearer JWT | Detail/perbarui/hapus genre |
| GET/POST | `/api/comics` | Bearer JWT | Daftar/buat komik |
| GET/PUT/DELETE | `/api/comics/:id` | Bearer JWT | Detail/perbarui/hapus komik |

Kirim token pada header `Authorization: Bearer <token>`. Registrasi menerima `username`, `email`, dan `password` (minimal 8 karakter). Untuk membuat atau memperbarui komik, gunakan `multipart/form-data`: `title`, `authorId`, opsional `synopsis`, `genreIds` (JSON array, misalnya `[1,2]`), dan `cover` (JPG/PNG maksimal 2 MB). Gambar dapat diakses melalui URL `/uploads/<nama-file>`.
