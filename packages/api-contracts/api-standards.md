# Standar Kontrak REST API (`/api/v1`)

Dokumen ini menjadi acuan bersama bagi tim **Backend (Flask)**, **Web (Next.js)**, dan **Mobile (React Native Expo)** agar kontrak permintaan, respons, dan validasi tetap seragam.

Spesifikasi mesin (OpenAPI 3.1.0) tersedia di [openapi.yaml](./openapi.yaml).

---

## 1. Base URL & Versioning

- **Prefix wajib:** `/api/v1`
- **Development lokal:** `http://localhost:5000/api/v1`
- **Perangkat fisik mobile:** `http://<IP_JARINGAN_LOKAL>:5000/api/v1`
- **Production:** wajib menggunakan **HTTPS**.

---

## 2. Format Respons Standar

Sesuai implementasi aktual pada `services/api/app/utils/response.py` dan `services/api/app/core/errors.py`.

### 2.1 Respons Sukses (Single Object / Action)
```json
{
  "success": true,
  "message": "Data berhasil disimpan",
  "data": {}
}
```

### 2.2 Respons Sukses (List dengan Pagination)
```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": [],
  "meta": {
    "page": 1,
    "per_page": 10,
    "total": 42,
    "total_pages": 5,
    "sort_by": "created_at",
    "sort_order": "desc"
  }
}
```

### 2.3 Respons Error
```json
{
  "success": false,
  "message": "Data permintaan tidak valid",
  "errors": {
    "weight_kg": ["Harus di antara 0.50 dan 50.00 kg."]
  }
}
```

---

## 3. Kode Status HTTP

| Status | Penggunaan |
| :--- | :--- |
| `200 OK` | Permintaan berhasil (GET, PUT, PATCH, action) |
| `201 Created` | Resource baru berhasil dibuat (POST) |
| `400 Bad Request` | Payload/query tidak valid secara logis atau JSON rusak |
| `401 Unauthorized` | Token tidak ada, kedaluwarsa, tidak valid, atau kredensial salah |
| `403 Forbidden` | Sudah login tetapi tidak memiliki role/permission yang diperlukan |
| `404 Not Found` | Resource tidak ditemukan |
| `409 Conflict` | Duplikasi data unik (username, email, NIK, kode posyandu) |
| `422 Unprocessable Entity` | Validasi skema field gagal (Marshmallow `ValidationError`) |
| `429 Too Many Requests` | Melebihi batas percobaan login / rate limit |
| `500 Internal Server Error` | Kesalahan tak terduga pada server |
| `503 Service Unavailable` | Dependensi utama (mis. MySQL) tidak dapat diakses |

---

## 4. Pagination, Filtering, dan Sorting

Berlaku seragam pada seluruh endpoint daftar (`GET /users`, `/posyandu`, `/cadres`, `/parents`, `/children`, `/visits`, `/measurements`, `/examinations`, `/immunizations`).

### Query Parameter Standar
| Parameter | Tipe | Default | Batas / Aturan |
| :--- | :--- | :--- | :--- |
| `page` | `integer` | `1` | Minimal `1` |
| `per_page` | `integer` | `10` | Minimal `1`, maksimal `100` |
| `search` | `string` | — | Pencarian case-insensitive pada kolom nama/kode utama |
| `sort_by` | `string` | tergantung modul | Wajib masuk *allowlist* per endpoint (mencegah SQL injection) |
| `sort_order` | `asc \| desc` | `desc` | Default `desc` untuk histori waktu, `asc` untuk daftar master |
| `date_from` | `date` (`YYYY-MM-DD`) | — | Filter tanggal awal inklusif |
| `date_to` | `date` (`YYYY-MM-DD`) | — | Filter tanggal akhir inklusif (`date_to >= date_from`) |

### Filter Khusus per Modul
- `/children`: `posyandu_id`, `parent_id`, `gender` (`L|P`), `status`
- `/cadres`: `posyandu_id`, `status`
- `/visits`: `child_id`, `posyandu_id`, `date_from`, `date_to`
- `/measurements`: `child_id`, `posyandu_id`, `visit_id`, `date_from`, `date_to`
- `/examinations`: `child_id`, `visit_id`, `nutrition_status`, `referral_required`, `date_from`, `date_to`
- `/immunizations`: `child_id`, `vaccine_name`, `date_from`, `date_to`
- `/reports/*`: `posyandu_id`, `date_from`, `date_to`

---

## 5. Format Tanggal, Zona Waktu, dan Satuan

| Jenis Data | Format Wire (API) | Zona Waktu | Contoh |
| :--- | :--- | :--- | :--- |
| Tanggal saja | ISO 8601 `YYYY-MM-DD` | Lokal tanggal kalender (tanpa shift UTC) | `"2024-08-17"` |
| Timestamp | ISO 8601 `YYYY-MM-DDTHH:mm:ssZ` | Disimpan & dikirim dalam **UTC**; UI menampilkan **WIB (`Asia/Jakarta`, UTC+7)** | `"2026-12-29T07:30:00Z"` |
| Berat badan | `number` (`kg`, 2 desimal) | — | `9.45` |
| Tinggi / panjang badan | `number` (`cm`, 2 desimal) | — | `74.20` |
| Lingkar kepala | `number` (`cm`, 2 desimal) | — | `44.50` |
| Jenis kelamin | Enum `L` (Laki-laki) atau `P` (Perempuan) | — | `"P"` |
| Status gizi | `gizi_baik \| gizi_kurang \| gizi_buruk \| gizi_lebih \| risiko_stunting \| belum_dinilai` | — | `"gizi_baik"` |
| Nomor telepon | String digit/E.164 (maks 25 karakter) | — | `"081234567890"` |
| NIK | String tepat **16 digit numerik** (opsional/nullable) | — | `"3201010101240001"` |

---

## 6. Aturan Validasi Input Utama

- **`users`:**
  - `username`: wajib, 3–60 karakter, hanya `[a-z0-9._-]`.
  - `password`: minimal 8 karakter (saat registrasi/buat user baru).
- **`children`:**
  - `birth_date`: tidak boleh di masa depan.
  - `birth_weight_kg`: `0.30`–`10.00` kg (opsional).
  - `birth_length_cm`: `20.00`–`70.00` cm (opsional).
- **`measurements`:**
  - `weight_kg`: wajib, `0.50`–`50.00` kg.
  - `height_cm`: wajib, `30.00`–`150.00` cm.
  - `measurement_position`: wajib (`terlentang` atau `berdiri`; disarankan `terlentang` untuk usia < 24 bulan).
  - `head_circumference_cm`: opsional, `20.00`–`70.00` cm.
  - Jika `correction_of_id` diisi, `correction_reason` wajib diisi (minimal 5 karakter).
- **`immunizations`:**
  - `administered_at`: tidak boleh jauh di masa depan (maks hari ini).
  - Jika `next_due_date` diisi, wajib `>= administered_at`.
- **Upload / Face Recognition:**
  - Ukuran payload gambar dibatasi `UPLOAD_MAX_CONTENT_LENGTH` (default `5 MB`).
  - Format diizinkan: `image/jpeg`, `image/png`.
  - Registrasi wajah wajib menyertakan `consent_accepted: true` dan `consent_version`.
  - Login password selalu tersedia sebagai alternatif non-biometrik.
