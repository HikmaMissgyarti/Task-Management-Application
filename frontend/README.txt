NEBULA FRONTEND — PETUNJUK INSTALASI

Isi:
- index.html
- css/style.css
- js/api.js
- js/app.js
- js/pages/overview.js
- js/pages/tasks.js
- js/pages/calendar.js
- js/pages/analytics.js

CARA MEMASANG
1. Ekstrak folder nebula-frontend.
2. Salin isi folder tersebut ke folder frontend di project kamu.
3. Pastikan backend aktif di http://localhost:5000.
4. Jalankan frontend melalui Live Server di VS Code (bukan membuka index.html langsung).
5. Buka alamat Live Server, biasanya http://127.0.0.1:5500.
6. Login menggunakan email dan password akun yang sudah dibuat lewat endpoint register.

CATATAN API
Frontend ini menggunakan:
- POST /api/auth/login
- GET /api/auth/profile
- GET /api/tasks
- POST /api/tasks
- PUT /api/tasks/:id
- DELETE /api/tasks/:id
- GET /api/projects
- POST /api/projects
- GET /api/categories
- GET /api/dashboard

KETERBATASAN VERSI INI
- Empat halaman mengikuti referensi PDF: Overview, My tasks, Calendar, Analytics.
- Calendar menggunakan due_date pada task; tidak ada field jam/jadwal karena tabel tasks saat ini hanya punya due_date.
- Analytics dihitung dari data tasks yang diambil frontend. Angka on-time rate sementara menggunakan completion rate karena API belum menyediakan metrik keterlambatan.
- Form task mendukung pilihan project dan category.
- Warna dan layout dibuat mengikuti referensi: sidebar putih, lavender, kartu putih, dan tampilan ringan/responsif.
