# Task Plan --- Sistem Posyandu Balita

**Arsitektur:** Monorepo\
**Frontend Web:** Next.js\
**Frontend Mobile:** React Native Expo\
**Backend API:** Python Flask\
**Database:** MySQL\
**Autentikasi:** Face Recognition + token-based authentication\
**Komunikasi:** REST API (HTTPS/JSON)

------------------------------------------------------------------------

## 1. Tujuan Proyek

Membangun satu repositori proyek (*monorepo*) untuk Sistem Posyandu
Balita yang mencakup aplikasi web, aplikasi mobile, backend REST API,
layanan pengenalan wajah, serta konfigurasi infrastruktur pengembangan.

Aplikasi web dan mobile menggunakan satu backend Flask dan satu database
MySQL sebagai sumber data terpusat.

## 2. Arsitektur Target

``` mermaid
flowchart TB
    subgraph CLIENT["CLIENT APPLICATIONS"]
        WEB["Next.js Web Application"]
        MOBILE["React Native Expo"]
    end

    subgraph SERVER["BACKEND SERVICES"]
        API["Python Flask REST API"]
        FACE["Face Recognition Service / Module"]
        AUTH["Authentication & Authorization"]
    end

    DB[("MySQL Database")]

    WEB <-->|HTTPS / JSON| API
    MOBILE <-->|HTTPS / JSON| API
    API --> AUTH
    API --> FACE
    API <-->|SQL / ORM| DB
```

### Alur utama

1.  Pengguna mengakses sistem melalui web Next.js atau aplikasi mobile
    React Native Expo.
2.  Aplikasi mengirim permintaan ke Flask REST API melalui HTTPS dengan
    payload JSON.
3.  Flask memvalidasi permintaan, autentikasi, otorisasi, dan
    menjalankan logika bisnis.
4.  Modul Face Recognition digunakan pada alur login wajah sesuai
    kebijakan autentikasi.
5.  Flask membaca atau menyimpan data ke MySQL.
6.  API mengembalikan respons JSON kepada aplikasi pemanggil.

> Face Recognition diproses di sisi backend. Aplikasi klien hanya
> menangkap dan mengirimkan citra atau data yang diperlukan melalui
> koneksi terenkripsi.

------------------------------------------------------------------------

## 3. Struktur Monorepo

Struktur awal yang direkomendasikan:

``` text
posyandu-balita/
├── apps/
│   ├── web/                       # Next.js web application
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   ├── services/          # API client
│   │   │   └── types/
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── mobile/                    # React Native Expo
│       ├── app/
│       ├── assets/
│       ├── src/
│       │   ├── components/
│       │   ├── features/
│       │   ├── hooks/
│       │   ├── services/          # API client
│       │   ├── stores/
│       │   └── types/
│       ├── app.json
│       ├── .env.example
│       └── package.json
│
├── services/
│   └── api/                       # Python Flask REST API
│       ├── app/
│       │   ├── api/
│       │   │   └── v1/
│       │   │       ├── auth/
│       │   │       ├── users/
│       │   │       ├── cadres/
│       │   │       ├── posyandu/
│       │   │       ├── children/
│       │   │       ├── parents/
│       │   │       ├── measurements/
│       │   │       ├── examinations/
│       │   │       ├── immunizations/
│       │   │       └── reports/
│       │   ├── core/              # Config, security, extensions
│       │   ├── models/            # ORM models
│       │   ├── schemas/           # Request/response validation
│       │   ├── services/          # Business logic
│       │   ├── face_recognition/  # Face processing and matching
│       │   └── utils/
│       ├── migrations/
│       ├── tests/
│       ├── requirements.txt
│       ├── .env.example
│       └── wsgi.py
│
├── packages/
│   └── api-contracts/             # API specification and shared contracts
│       ├── openapi.yaml
│       └── README.md
│
├── database/
│   ├── migrations/                # Jika migrasi dikelola terpusat
│   ├── seeds/
│   └── README.md
│
├── docs/
│   ├── architecture/
│   ├── api/
│   ├── database/
│   ├── user-guide/
│   └── decisions/
│
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   └── scripts/
│
├── .github/
│   └── workflows/
├── .gitignore
├── README.md
└── TASKPLAN.md
```

**Catatan:** Gunakan satu sumber pengelolaan migrasi database. Pada
implementasi Flask, pilihan paling sederhana adalah menempatkan migrasi
bersama backend di `services/api/migrations/`. Folder `database/` dapat
digunakan untuk dokumentasi, seed tambahan, dan skrip operasional agar
tidak terjadi duplikasi migrasi.

------------------------------------------------------------------------

## 4. Modul Fungsional

  -----------------------------------------------------------------------
  Kode              Modul             Fungsi utama      Prioritas
  ----------------- ----------------- ----------------- -----------------
  MOD-01            Authentication &  Login, logout,    P0
                    User              token, profil,    
                                      role dan          
                                      permission        

  MOD-02            Face Recognition  Registrasi wajah, P0
                                      verifikasi,       
                                      pengelolaan       
                                      template          

  MOD-03            Master Posyandu   Data posyandu,    P0
                                      lokasi, jadwal    
                                      dan status        

  MOD-04            Manajemen Kader   Data kader dan    P1
                                      penugasan         
                                      posyandu          

  MOD-05            Data Orang Tua    Identitas dan     P1
                                      kontak orang      
                                      tua/wali          

  MOD-06            Data Balita       Identitas,        P1
                                      tanggal lahir,    
                                      jenis kelamin dan 
                                      wali              

  MOD-07            Pengukuran        Berat badan,      P1
                                      tinggi/panjang    
                                      badan, lingkar    
                                      kepala dan        
                                      tanggal ukur      

  MOD-08            Pemeriksaan       Catatan           P1
                    Kesehatan         pemeriksaan dan   
                                      tindak lanjut     

  MOD-09            Imunisasi         Jenis, tanggal    P1
                                      pemberian dan     
                                      riwayat imunisasi 

  MOD-10            Dashboard         Ringkasan data    P2
                                      dan indikator     
                                      operasional       

  MOD-11            Laporan           Rekap kunjungan,  P2
                                      pengukuran,       
                                      pemeriksaan dan   
                                      imunisasi         

  MOD-12            Audit Log         Riwayat aktivitas P1
                                      dan perubahan     
                                      data penting      
  -----------------------------------------------------------------------

Prioritas: **P0** fondasi wajib, **P1** fungsi inti, **P2** pengembangan
lanjutan.

------------------------------------------------------------------------

## 5. Task Plan Pengembangan

### Fase 0 --- Inisialisasi dan fondasi repositori

-   [ ] Membuat repository Git `posyandu-balita`.
-   [ ] Membuat struktur monorepo sesuai rancangan.
-   [ ] Menulis README utama dan aturan kontribusi.
-   [ ] Menetapkan strategi branch dan commit.
-   [ ] Menyiapkan `.gitignore` untuk Node.js, Python, Expo, file lokal,
    dan secret.
-   [ ] Menyediakan `.env.example` untuk setiap aplikasi.
-   [ ] Menetapkan standar format, lint, dan penamaan kode.
-   [ ] Menyiapkan dokumentasi keputusan arsitektur (ADR).

**Kriteria selesai:** Web, mobile, dan API berada dalam satu repository,
dapat dijalankan secara terpisah, dan tidak ada secret yang masuk ke
Git.

### Fase 1 --- Setup teknologi dan development environment

**Web --- Next.js** - \[ \] Inisialisasi Next.js dengan TypeScript. - \[
\] Menyiapkan struktur App Router. - \[ \] Menyiapkan layout, navigasi,
halaman login, dan dashboard awal. - \[ \] Membuat API client
terpusat. - \[ \] Menyiapkan validasi form dan penanganan error.

**Mobile --- React Native Expo** - \[ \] Inisialisasi proyek Expo dengan
TypeScript. - \[ \] Menyiapkan navigasi dan struktur screen. - \[ \]
Menyiapkan konfigurasi environment. - \[ \] Membuat API client
terpusat. - \[ \] Menyiapkan permission kamera dan pengujian pada
perangkat fisik.

**Backend --- Flask** - \[ \] Membuat virtual environment dan dependency
management. - \[ \] Menyiapkan application factory dan konfigurasi
environment. - \[ \] Membuat blueprint API versi `/api/v1`. - \[ \]
Menyiapkan SQLAlchemy dan Flask-Migrate. - \[ \] Menyiapkan validasi
request dan format respons konsisten. - \[ \] Menambahkan endpoint
health check.

**Database --- MySQL** - \[ \] Menyiapkan database development. - \[ \]
Menentukan charset `utf8mb4`. - \[ \] Menyiapkan user database dengan
hak akses minimum. - \[ \] Menguji koneksi Flask ke MySQL. - \[ \]
Menyiapkan migration dan seed awal.

**Kriteria selesai:** Ketiga aplikasi dapat berjalan di lingkungan
development dan Flask berhasil terhubung ke MySQL.

### Fase 2 --- Desain database dan kontrak API

-   [x] Menyusun ERD. *(lihat `database/ERD.md`)*
-   [x] Menentukan tabel pengguna, role, permission, dan audit log.
-   [x] Menentukan tabel posyandu dan penugasan kader.
-   [x] Menentukan tabel orang tua/wali dan balita.
-   [x] Menentukan tabel pengukuran, pemeriksaan, dan imunisasi.
-   [x] Menentukan relasi, foreign key, index, dan aturan penghapusan
    data.
-   [x] Menyusun standar pagination, filtering, sorting, dan error
    response. *(lihat `packages/api-contracts/api-standards.md`)*
-   [x] Menulis OpenAPI Specification. *(lihat `packages/api-contracts/openapi.yaml`)*
-   [x] Menentukan format tanggal, zona waktu, satuan pengukuran, dan
    validasi data.

**Kriteria selesai:** ERD disetujui dan kontrak API dapat digunakan oleh
tim web dan mobile tanpa bergantung pada implementasi internal backend.

### Fase 3 --- Authentication dan Face Recognition

**Authentication** - \[ \] Membuat model User, Role, dan Permission. -
\[ \] Membuat endpoint login dan logout. - \[ \] Menerapkan access token
dan mekanisme refresh/revocation yang aman. - \[ \] Membuat middleware
autentikasi. - \[ \] Membuat otorisasi berbasis role dan permission. -
\[ \] Membuat endpoint profil pengguna. - \[ \] Menambahkan rate
limiting dan pencatatan percobaan login.

**Face Recognition** - \[ \] Menentukan library dan model pengenalan
wajah. - \[ \] Membuat alur persetujuan dan registrasi wajah. - \[ \]
Membuat validasi kualitas citra. - \[ \] Mengembangkan ekstraksi
fitur/embedding wajah. - \[ \] Menyimpan template biometrik secara
terlindungi. - \[ \] Membuat endpoint verifikasi wajah. - \[ \]
Menentukan threshold berdasarkan pengujian. - \[ \] Menguji false
acceptance dan false rejection. - \[ \] Menyediakan alternatif login
non-biometrik. - \[ \] Membuat kebijakan retensi dan penghapusan data
biometrik.

**Kriteria selesai:** Pengguna dapat login dengan mekanisme yang
ditetapkan, verifikasi wajah teruji, dan kegagalan pengenalan tidak
mengunci pengguna dari seluruh akses.

### Fase 4 --- Pengembangan modul data inti

-   [ ] CRUD master posyandu.
-   [ ] CRUD kader dan penugasan.
-   [ ] CRUD orang tua/wali.
-   [ ] CRUD data balita.
-   [ ] Validasi identitas dan relasi orang tua dengan balita.
-   [ ] Pencatatan kunjungan posyandu.
-   [ ] Pengujian hak akses per role.
-   [ ] Pencatatan audit untuk perubahan data penting.

**Kriteria selesai:** Data master dapat dikelola melalui API dan
digunakan oleh aplikasi web maupun mobile.

### Fase 5 --- Pengukuran dan layanan kesehatan balita

-   [ ] Membuat form pencatatan berat badan.
-   [ ] Membuat form tinggi/panjang badan.
-   [ ] Membuat form lingkar kepala bila diperlukan.
-   [ ] Menyimpan tanggal, petugas, posyandu, dan riwayat pengukuran.
-   [ ] Membuat modul pemeriksaan kesehatan.
-   [ ] Membuat modul imunisasi.
-   [ ] Menyediakan riwayat pertumbuhan dan kesehatan per balita.
-   [ ] Memvalidasi satuan dan rentang input.
-   [ ] Menyediakan mekanisme koreksi data dengan audit trail.

**Kriteria selesai:** Riwayat pengukuran, pemeriksaan, dan imunisasi
tersimpan serta dapat ditampilkan berdasarkan balita dan periode.

### Fase 6 --- Implementasi aplikasi web Next.js

-   [ ] Membuat halaman login.
-   [ ] Mengintegrasikan autentikasi dan Face Recognition.
-   [ ] Membuat dashboard administrator.
-   [ ] Membuat manajemen pengguna dan role.
-   [ ] Membuat manajemen posyandu dan kader.
-   [ ] Membuat manajemen orang tua dan balita.
-   [ ] Membuat halaman pengukuran dan pemeriksaan.
-   [ ] Membuat halaman imunisasi.
-   [ ] Membuat halaman laporan.
-   [ ] Membuat tampilan responsif dan penanganan kondisi loading,
    empty, dan error.

**Kriteria selesai:** Alur administrasi inti dapat dilakukan melalui
browser dan seluruh data berasal dari REST API.

### Fase 7 --- Implementasi aplikasi mobile React Native Expo

-   [ ] Membuat halaman login.
-   [ ] Mengintegrasikan autentikasi API.
-   [ ] Mengintegrasikan kamera untuk proses verifikasi wajah.
-   [ ] Membuat halaman dashboard petugas/kader.
-   [ ] Membuat pencarian dan detail balita.
-   [ ] Membuat pencatatan kunjungan.
-   [ ] Membuat input pengukuran.
-   [ ] Membuat input pemeriksaan.
-   [ ] Membuat pencatatan imunisasi.
-   [ ] Menampilkan riwayat balita.
-   [ ] Menangani koneksi lambat, kegagalan API, dan pengiriman ulang
    yang aman.

**Kriteria selesai:** Petugas dapat menjalankan alur operasional inti
melalui perangkat Android/iOS yang didukung Expo.

### Fase 8 --- Dashboard dan pelaporan

-   [ ] Membuat ringkasan jumlah balita terdaftar.
-   [ ] Membuat ringkasan jumlah posyandu dan kader.
-   [ ] Membuat statistik kunjungan per periode.
-   [ ] Membuat rekap pengukuran.
-   [ ] Membuat rekap imunisasi.
-   [ ] Membuat filter berdasarkan posyandu dan periode.
-   [ ] Menyediakan ekspor laporan sesuai kebutuhan operasional.
-   [ ] Memvalidasi konsistensi angka dashboard dengan data sumber.

**Kriteria selesai:** Dashboard dan laporan menampilkan data yang
konsisten dengan database.

### Fase 9 --- Pengujian, keamanan, dan UAT

-   [ ] Unit test untuk service dan validasi backend.
-   [ ] Integration test endpoint API dan MySQL.
-   [ ] API contract test berdasarkan OpenAPI.
-   [ ] Pengujian integrasi web dan API.
-   [ ] Pengujian integrasi mobile dan API.
-   [ ] Pengujian autentikasi, role, dan permission.
-   [ ] Pengujian keamanan input, upload, token, dan session.
-   [ ] Pengujian perlindungan data pribadi dan biometrik.
-   [ ] Pengujian backup dan restore database.
-   [ ] UAT bersama admin, kader, dan petugas terkait.
-   [ ] Perbaikan bug dan dokumentasi hasil pengujian.

**Kriteria selesai:** Tidak ada bug kritis yang belum ditangani,
skenario utama lulus UAT, dan kontrol keamanan dasar telah diverifikasi.

### Fase 10 --- Deployment dan operasional

-   [ ] Menyiapkan konfigurasi production terpisah.
-   [ ] Menyiapkan server MySQL dan kebijakan backup.
-   [ ] Menyiapkan deployment Flask API.
-   [ ] Menyiapkan deployment Next.js.
-   [ ] Menyiapkan konfigurasi domain dan HTTPS.
-   [ ] Mengatur CORS hanya untuk origin yang diizinkan.
-   [ ] Mengatur secret melalui environment/secret manager.
-   [ ] Mengatur logging, monitoring, dan alert.
-   [ ] Menyiapkan pipeline CI untuk lint dan test.
-   [ ] Menyiapkan prosedur release dan rollback.
-   [ ] Menyiapkan build dan distribusi aplikasi Expo.
-   [ ] Menulis panduan instalasi, penggunaan, dan pemeliharaan.

**Kriteria selesai:** Sistem tersedia pada lingkungan production, dapat
dipantau, dan memiliki prosedur backup serta pemulihan.

------------------------------------------------------------------------

## 6. Rancangan Endpoint REST API

Prefix seluruh endpoint: `/api/v1`

  ---------------------------------------------------------------------------
  Modul             Method            Endpoint              Keterangan
  ----------------- ----------------- --------------------- -----------------
  Auth              POST              `/auth/login`         Login akun

  Auth              POST              `/auth/face/verify`   Verifikasi wajah

  Auth              POST              `/auth/refresh`       Refresh token

  Auth              POST              `/auth/logout`        Logout/revoke
                                                            token

  User              GET               `/users/me`           Profil pengguna

  User              GET/POST          `/users`              Daftar/tambah
                                                            pengguna

  Posyandu          GET/POST          `/posyandu`           Daftar/tambah
                                                            posyandu

  Kader             GET/POST          `/cadres`             Daftar/tambah
                                                            kader

  Orang tua         GET/POST          `/parents`            Daftar/tambah
                                                            orang tua

  Balita            GET/POST          `/children`           Daftar/tambah
                                                            balita

  Balita            GET/PUT           `/children/{id}`      Detail/perbarui
                                                            balita

  Pengukuran        GET/POST          `/measurements`       Riwayat/tambah
                                                            pengukuran

  Pemeriksaan       GET/POST          `/examinations`       Riwayat/tambah
                                                            pemeriksaan

  Imunisasi         GET/POST          `/immunizations`      Riwayat/tambah
                                                            imunisasi

  Laporan           GET               `/reports/summary`    Ringkasan
                                                            dashboard

  Laporan           GET               `/reports/visits`     Rekap kunjungan
  ---------------------------------------------------------------------------

Endpoint dan payload final ditetapkan pada fase desain API. Endpoint
Face Recognition untuk registrasi, verifikasi, dan penghapusan template
perlu dibedakan sesuai kebutuhan keamanan dan persetujuan pengguna.

------------------------------------------------------------------------

## 7. Rancangan Entitas Database Awal

Entitas berikut merupakan rancangan awal untuk divalidasi saat
penyusunan ERD.

  -----------------------------------------------------------------------
  Entitas                             Atribut/relasi utama
  ----------------------------------- -----------------------------------
  users                               id, name, username/email,
                                      password_hash, status

  roles                               id, name

  permissions                         id, name

  user_roles                          user_id, role_id

  role_permissions                    role_id, permission_id

  face_templates                      user_id, encrypted_template,
                                      created_at, revoked_at

  posyandu                            id, name, address, status

  cadres                              id, user_id, posyandu_id

  parents                             id, name, contact, address

  children                            id, parent_id, name, birth_date,
                                      gender

  visits                              id, child_id, posyandu_id,
                                      visit_date, cadre_id

  measurements                        id, child_id, visit_id, weight,
                                      height, head_circumference,
                                      measured_at

  examinations                        id, child_id, visit_id, notes,
                                      examiner_id

  immunizations                       id, child_id, vaccine_name,
                                      administered_at, officer_id

  audit_logs                          id, user_id, action, entity,
                                      entity_id, created_at
  -----------------------------------------------------------------------

**Perhatian:** Jangan menyimpan password dalam bentuk teks biasa. Data
biometrik harus diperlakukan sebagai data pribadi sensitif, dilindungi
dengan kontrol akses ketat, enkripsi, pembatasan retensi, dan mekanisme
penghapusan.

------------------------------------------------------------------------

## 8. Strategi Integrasi Antar-Aplikasi

-   Flask menjadi satu-satunya pintu akses data bisnis.
-   Next.js dan React Native Expo tidak mengakses MySQL secara langsung.
-   Kontrak API didokumentasikan menggunakan OpenAPI.
-   API client dibuat terpisah pada masing-masing aplikasi.
-   Respons API menggunakan format konsisten.
-   Semua endpoint privat memerlukan autentikasi dan otorisasi.
-   Komunikasi production wajib menggunakan HTTPS.
-   Perubahan kontrak API harus dikomunikasikan kepada tim web dan
    mobile.

Contoh format respons:

``` json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": {},
  "meta": {
    "page": 1,
    "per_page": 10,
    "total": 0
  }
}
```

------------------------------------------------------------------------

## 9. Environment Variables

### `apps/web/.env.example`

``` env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```

### `apps/mobile/.env.example`

``` env
EXPO_PUBLIC_API_BASE_URL=http://YOUR_LOCAL_NETWORK_IP:5000/api/v1
```

Untuk perangkat fisik, `localhost` mengarah ke perangkat itu sendiri,
bukan komputer development. Gunakan alamat IP jaringan lokal atau
endpoint development yang dapat dijangkau perangkat.

### `services/api/.env.example`

``` env
FLASK_ENV=development
SECRET_KEY=change-me
JWT_SECRET_KEY=change-me

DATABASE_URL=mysql+pymysql://posyandu_user:password@localhost:3306/posyandu_balita

CORS_ORIGINS=http://localhost:3000
UPLOAD_MAX_CONTENT_LENGTH=5242880
```

Jangan memasukkan file `.env` aktual ke repository.

------------------------------------------------------------------------

## 10. Strategi Branch dan CI/CD

Contoh branch:

-   `main` --- kode production.
-   `develop` --- integrasi pengembangan.
-   `feature/web-*` --- fitur Next.js.
-   `feature/mobile-*` --- fitur Expo.
-   `feature/api-*` --- fitur Flask.
-   `fix/*` --- perbaikan bug.

Pipeline CI minimum:

1.  Checkout repository.
2.  Install dependency sesuai workspace.
3.  Jalankan formatter dan linter.
4.  Jalankan unit test backend.
5.  Jalankan test web dan mobile.
6.  Jalankan pemeriksaan kontrak API.
7.  Build aplikasi yang relevan.
8.  Simpan hasil test sebagai artefak pipeline.

Deployment web, API, dan mobile dapat dilakukan secara independen
walaupun berada dalam satu repository.

------------------------------------------------------------------------

## 11. Definition of Done

Sebuah task dinyatakan selesai jika:

-   [ ] Implementasi sesuai kebutuhan dan kontrak API.
-   [ ] Validasi input dan penanganan error tersedia.
-   [ ] Hak akses telah diterapkan.
-   [ ] Test yang relevan lulus.
-   [ ] Tidak ada secret atau data pribadi dalam source control/log.
-   [ ] Dokumentasi teknis diperbarui.
-   [ ] Perubahan telah melalui code review.
-   [ ] Fitur dapat diuji pada lingkungan yang ditentukan.

------------------------------------------------------------------------

## 12. Milestone Implementasi

  Milestone   Hasil utama                                     Ketergantungan
  ----------- ----------------------------------------------- ----------------
  M1          Monorepo dan development environment siap       Fase 0--1
  M2          ERD dan kontrak API disepakati                  Fase 2
  M3          Authentication dan Face Recognition berfungsi   Fase 3
  M4          Modul master data dan data balita selesai       Fase 4
  M5          Pengukuran, pemeriksaan, imunisasi selesai      Fase 5
  M6          Web dan mobile terintegrasi                     Fase 6--7
  M7          Dashboard dan laporan selesai                   Fase 8
  M8          UAT dan keamanan selesai                        Fase 9
  M9          Production deployment                           Fase 10

Durasi setiap milestone ditetapkan setelah jumlah pengembang, ruang
lingkup final, dan target implementasi disepakati.

## 13. Keputusan Teknis yang Perlu Ditetapkan

Sebelum implementasi penuh, konfirmasikan keputusan berikut:

1.  **Face Recognition:** apakah menjadi metode login utama atau faktor
    autentikasi tambahan? Sediakan alternatif non-biometrik.
2.  **Metode pengukuran:** tentukan satuan, standar pencatatan, dan
    aturan validasi.
3.  **Hak akses:** tentukan perbedaan hak Admin, Petugas Kesehatan, dan
    Kader.
4.  **Operasional mobile:** tentukan apakah aplikasi harus mendukung
    pencatatan offline dan sinkronisasi.
5.  **Privasi:** tetapkan dasar pemrosesan, persetujuan, retensi,
    penghapusan, serta akses data anak dan biometrik.
6.  **Deployment:** tentukan server, domain, backup, dan lingkungan
    staging/production.

------------------------------------------------------------------------

## 14. Urutan Eksekusi yang Disarankan

Mulai dari **Fase 0 sampai Fase 3** untuk membangun fondasi repository,
database, kontrak API, dan autentikasi. Setelah itu kembangkan modul
data inti pada backend, kemudian integrasikan Next.js dan React Native
Expo secara bertahap.

Prinsip utama proyek:

**One Repository · One Backend API · One Central Database · Multiple
Client Applications**
