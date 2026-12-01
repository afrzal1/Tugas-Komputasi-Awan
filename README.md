# FacilityBook — Campus Facility Booking System (Tugas 11)

Aplikasi web peminjaman fasilitas kampus dengan arsitektur terpisah antara **Static Front-End** dan **Back-End REST API** yang berkomunikasi melalui **protokol HTTP (JSON + CORS)** serta penyimpanan data **in-memory JSON/DICT** (tanpa database).

---

## Struktur Proyek

```text
Tugas FacilityBook/
├── README.md
├── .gitignore
├── backend/
│   ├── app.py              # Flask HTTP REST API Server (port 5000)
│   ├── data.py             # Hardcoded JSON/DICT data store (USERS, FACILITIES, BOOKINGS)
│   └── requirements.txt    # Dependencies: flask, flask-cors
└── frontend/
    ├── index.html          # Halaman Login (Screen 1)
    ├── register.html       # Halaman Register (Screen 2)
    ├── dashboard.html      # Halaman Dashboard & Browse Facilities (Screen 3)
    ├── admin.html          # Halaman Admin Facility Management CRUD (Screen 6)
    ├── book.html           # Placeholder Book a Facility (Tahap Minggu 12-13)
    ├── bookings.html       # Placeholder My Bookings (Tahap Minggu 12-13)
    ├── css/style.css       # Design System (#B91C1C Crimson Red, #1E293B Deep Slate)
    ├── js/
    │   ├── api.js          # HTTP fetch() client & session helper
    │   ├── auth.js         # Controller Login & Register
    │   ├── dashboard.js    # Controller Dashboard stats, search & filter fasilitas
    │   └── admin.js        # Controller Admin CRUD Fasilitas
    └── assets/images/      # Ilustrasi SVG lokal fasilitas kampus
```

---

## Cakupan Fitur Tahap Tugas 11 (Opsi A — MVP)

- **Authentication (HTTP `POST`):** Register akun baru & Login menggunakan Email atau NIM/NIP.
- **Entity `User` CRUD:** `GET`, `POST` (register), `PUT`, `DELETE` pada `/api/users`.
- **Entity `Facility` CRUD:** `GET` (dengan filter search & category), `POST`, `PUT`, `DELETE` pada `/api/facilities`, terhubung ke halaman **Dashboard & Browse Facilities** serta **Admin Facility Management**.
- **Dashboard Stats:** `GET /api/dashboard/stats` menghitung statistik secara dinamis dari data `DICT`.
- **Tahap Berikutnya (Minggu 12–13):** Transaksi **Book a Facility** (validasi bentrok jadwal melibatkan `User + Facility + Booking`) dan halaman **My Bookings + Cancel Booking**.

---

## Cara Menjalankan Aplikasi

### 1. Jalankan Back-End (Flask HTTP Server — Port 5000)
Buka terminal pertama di folder proyek:

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Back-End akan berjalan di `http://127.0.0.1:5000`.

### 2. Jalankan Static Front-End (HTTP Server — Port 8080)
Buka terminal kedua di folder proyek:

```bash
cd frontend
python -m http.server 8080
```

Buka browser dan akses: **`http://127.0.0.1:8080`**

---

## Akun Demo (Hardcoded di `backend/data.py`)

| Role | Email | NIM / NIP | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | `jane@campus.ac.id` | `1989010101` | `password123` |
| **Mahasiswa** | `budi@campus.ac.id` | `1301220001` | `password123` |
| **Dosen** | `sari@campus.ac.id` | `1985041202` | `password123` |

---

## Daftar Endpoint HTTP API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Cek status server Back-End |
| `POST` | `/api/auth/register` | Registrasi akun user baru |
| `POST` | `/api/auth/login` | Login menggunakan Email / NIM / NIP |
| `GET` | `/api/users` | Ambil semua user |
| `GET` / `PUT` / `DELETE` | `/api/users/<id>` | Detail, update, atau hapus user |
| `GET` | `/api/facilities` | List fasilitas (mendukung `?search=` & `?category=`) |
| `POST` | `/api/facilities` | Tambah fasilitas baru |
| `GET` / `PUT` / `DELETE` | `/api/facilities/<id>` | Detail, update, atau hapus fasilitas |
| `GET` | `/api/dashboard/stats` | Ringkasan statistik dashboard |
