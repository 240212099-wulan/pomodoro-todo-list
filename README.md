# 🐶 Snoopy Task Hub (Full-Stack)

Aplikasi To-Do List + Pomodoro Timer bertema Snoopy (cream & warm brown). Project Akhir mata kuliah Web Framework.

**Arsitektur:** `Next.js (Frontend)  →  FastAPI (Backend/API)  →  PostgreSQL (Database)`
Frontend tidak pernah mengakses database; semua data lewat REST API.

## Fitur
- Register, login (email + password), logout, session berbasis JWT
- Task: tambah, lihat, edit, hapus, tandai selesai, cari; punya title, description, deadline, priority, category
- Dashboard: total/aktif/selesai, mendekati deadline, terlambat, aktivitas 7 hari (data dari backend)
- Pomodoro: focus / short break / long break, start-pause-reset, bisa untuk task tertentu; sesi selesai tercatat ke database + ringkasan sesi fokus
- Profil (nickname, avatar) dan Settings (mode gelap, notifikasi, durasi timer) tersimpan per pengguna

## Teknologi
Next.js 16 + React 19 + TypeScript + Tailwind • FastAPI • SQLAlchemy • PostgreSQL • JWT (PyJWT) • bcrypt • pytest

## Struktur
```
snoopy-task-hub/        # Frontend Next.js
  app/components/       # UI (desain tidak diubah)
  app/lib/api.ts        # SEMUA request ke backend ada di sini
backend/
  app/main.py           # entry point, CORS, daftar router
  app/database.py       # koneksi SQLAlchemy
  app/models/           # tabel: users, tasks, pomodoro_sessions, user_settings
  app/schemas/          # validasi request/response (Pydantic)
  app/routers/          # endpoint HTTP (tipis)
  app/services/         # business logic
  app/dependencies/     # get_current_user (cek token)
  app/core/             # config (.env) & security (hash, JWT)
  tests/                # pytest
```

## Prasyarat
Node.js 20+, Python 3.11+, PostgreSQL 14+

## Setup PostgreSQL
```sql
CREATE DATABASE snoopy_task_hub;
```
Tabel dibuat otomatis saat backend pertama kali dijalankan.

## Menjalankan Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows  (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env  -> lalu isi DATABASE_URL & SECRET_KEY
uvicorn app.main:app --reload
```
Swagger UI: http://localhost:8000/docs (login lewat `/api/auth/login`, salin `access_token`, klik **Authorize**).

Contoh SECRET_KEY: `python -c "import secrets; print(secrets.token_hex(32))"`

## Menjalankan Frontend
```bash
cd snoopy-task-hub
npm install
copy .env.example .env.local   # Mac/Linux: cp
npm run dev
```
Buka http://localhost:3000. Pastikan `CORS_ORIGINS` di `backend/.env` sama dengan alamat frontend.

## Environment Variables
| File | Variabel | Keterangan |
|---|---|---|
| backend/.env | `DATABASE_URL` | `postgresql+psycopg2://USER:PASSWORD@localhost:5432/snoopy_task_hub` |
| backend/.env | `SECRET_KEY` | kunci penandatangan JWT (acak, rahasia) |
| backend/.env | `ACCESS_TOKEN_EXPIRE_MINUTES` | masa berlaku token (default 1440) |
| backend/.env | `CORS_ORIGINS` | origin frontend, pisahkan koma |
| snoopy-task-hub/.env.local | `NEXT_PUBLIC_API_URL` | alamat backend |

## API Endpoints
| Method | Path | Keterangan |
|---|---|---|
| POST | /api/auth/register | daftar (balas token) |
| POST | /api/auth/login | login (balas token) |
| GET | /api/auth/me | data user login |
| GET | /api/tasks | daftar task (`?q=&completed=&priority=&category=`) |
| POST | /api/tasks | buat task |
| GET/PUT/PATCH/DELETE | /api/tasks/{id} | detail / edit penuh / edit sebagian / hapus |
| GET | /api/dashboard/summary | ringkasan dashboard |
| POST | /api/pomodoro/sessions | catat sesi |
| GET | /api/pomodoro/sessions | riwayat sesi |
| GET | /api/pomodoro/summary | ringkasan sesi fokus |
| GET/PUT | /api/profile | profil |
| GET/PUT | /api/settings | pengaturan |

Semua endpoint selain register/login butuh header `Authorization: Bearer <token>`.

## Testing Backend
```bash
cd backend
pytest -v
```
Test memakai SQLite in-memory (tidak menyentuh database PostgreSQL kamu). Mencakup register, login (berhasil/gagal), CRUD task, tandai selesai, input invalid, isolasi data antar user, endpoint tanpa login, sesi Pomodoro, profil, settings, dashboard.

## Keamanan
Password di-hash bcrypt • JWT • tiap query task dibatasi `user_id` pengguna login (task orang lain → 404) • SQLAlchemy ORM (anti SQL injection) • CORS hanya origin yang diizinkan • secret di `.env` • hashed password tidak pernah dikembalikan API.

## Panduan Penggunaan
1. Klik **start** → **Daftar**, isi nickname, email, password (min. 8 karakter, huruf + angka).
2. Tambah tugas dari Dashboard / My Tasks; centang untuk menandai selesai; pakai kotak cari di atas.
3. Klik **⏱️ Fokus** pada task, atau buka **Quick Pomodoro**. Sesi yang habis waktunya otomatis tercatat.
4. Atur durasi timer & mode gelap di **Settings**; ubah nickname/avatar di **Profile**.


# nama kelompok: Hanifah, Lulu, Rahma, Wulan