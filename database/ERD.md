# Entity Relationship Diagram (ERD) & Spesifikasi Skema Database

**Proyek:** Sistem Posyandu Balita  
**Database:** MySQL 8.x (`InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`)  
**Migrasi Terpusat:** `services/api/migrations/` (Flask-Migrate / Alembic)  
**Zona Waktu Penyimpanan:** UTC (`DATETIME` disimpan dalam UTC; ditampilkan di klien dalam `Asia/Jakarta` / WIB)

---

## 1. Diagram ERD (Mermaid)

```mermaid
erDiagram
    users ||--o{ user_roles : memiliki
    roles ||--o{ user_roles : diberikan_ke
    roles ||--o{ role_permissions : memiliki
    permissions ||--o{ role_permissions : diberikan_ke

    users ||--o{ refresh_tokens : memiliki
    users ||--o{ login_attempts : mencoba
    users ||--o{ face_templates : memiliki_template
    users ||--o{ audit_logs : melakukan

    users ||--o{ cadres : ditugaskan_sebagai
    posyandu ||--o{ cadres : memiliki_kader

    parents ||--o{ children : wali_dari
    posyandu ||--o{ children : terdaftar_di

    children ||--o{ visits : mengunjungi
    posyandu ||--o{ visits : lokasi_kunjungan
    cadres ||--o{ visits : melayani
    users ||--o{ visits : mencatat

    children ||--o{ measurements : diukur
    visits ||--o{ measurements : mencakup
    posyandu ||--o{ measurements : lokasi_ukur
    users ||--o{ measurements : pencatat_ukur
    measurements ||--o{ measurements : koreksi_dari

    children ||--o{ examinations : diperiksa
    visits ||--o{ examinations : mencakup
    users ||--o{ examinations : pemeriksa

    children ||--o{ immunizations : diimunisasi
    visits ||--o{ immunizations : mencakup
    users ||--o{ immunizations : petugas_imunisasi

    users {
        int id PK
        varchar name
        varchar username UK
        varchar email UK
        varchar phone
        varchar password_hash
        enum status
        datetime last_login_at
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    roles {
        int id PK
        varchar name UK
        varchar description
        datetime created_at
    }

    permissions {
        int id PK
        varchar name UK
        varchar module
        varchar description
        datetime created_at
    }

    user_roles {
        int user_id PK,FK
        int role_id PK,FK
        datetime assigned_at
        int assigned_by FK
    }

    role_permissions {
        int role_id PK,FK
        int permission_id PK,FK
    }

    refresh_tokens {
        int id PK
        int user_id FK
        varchar token_jti UK
        varchar device_info
        datetime expires_at
        datetime revoked_at
        datetime created_at
    }

    login_attempts {
        bigint id PK
        varchar identifier
        int user_id FK
        enum method
        varchar ip_address
        varchar user_agent
        boolean success
        varchar failure_reason
        datetime created_at
    }

    face_templates {
        int id PK
        int user_id FK
        varchar model_name
        varchar model_version
        mediumblob encrypted_embedding
        varchar encryption_key_version
        decimal quality_score
        datetime consent_given_at
        varchar consent_version
        boolean is_active
        datetime expires_at
        datetime revoked_at
        datetime created_at
        datetime updated_at
    }

    posyandu {
        int id PK
        varchar code UK
        varchar name
        varchar address
        varchar rt_rw
        varchar kelurahan
        varchar kecamatan
        enum status
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    cadres {
        int id PK
        int user_id FK
        int posyandu_id FK
        enum position
        date assigned_from
        date assigned_until
        enum status
        datetime created_at
        datetime updated_at
    }

    parents {
        int id PK
        varchar nik UK
        varchar full_name
        enum relationship
        varchar phone
        varchar address
        varchar rt_rw
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    children {
        int id PK
        int parent_id FK
        int posyandu_id FK
        varchar nik UK
        varchar full_name
        date birth_date
        enum gender
        decimal birth_weight_kg
        decimal birth_length_cm
        smallint birth_order
        enum status
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    visits {
        int id PK
        int child_id FK
        int posyandu_id FK
        int cadre_id FK
        int recorded_by FK
        date visit_date
        text notes
        datetime created_at
        datetime updated_at
    }

    measurements {
        int id PK
        int child_id FK
        int visit_id FK
        int posyandu_id FK
        int recorded_by FK
        decimal weight_kg
        decimal height_cm
        enum measurement_position
        decimal head_circumference_cm
        datetime measured_at
        int correction_of_id FK
        varchar correction_reason
        text notes
        datetime created_at
        datetime updated_at
    }

    examinations {
        int id PK
        int child_id FK
        int visit_id FK
        int examiner_id FK
        datetime examined_at
        text complaint
        text findings
        enum nutrition_status
        text follow_up
        boolean referral_required
        datetime created_at
        datetime updated_at
    }

    immunizations {
        int id PK
        int child_id FK
        int visit_id FK
        int officer_id FK
        varchar vaccine_name
        smallint dose_number
        varchar batch_number
        date administered_at
        date next_due_date
        text notes
        datetime created_at
        datetime updated_at
    }

    audit_logs {
        bigint id PK
        int user_id FK
        varchar action
        varchar entity_type
        varchar entity_id
        json before_data
        json after_data
        varchar ip_address
        varchar user_agent
        varchar request_id
        datetime created_at
    }
```

---

## 2. Spesifikasi Tabel, Index, dan Aturan Penghapusan

### 2.1 Domain Autentikasi, Otorisasi, Biometrik, dan Audit

#### `users`
Menyimpan akun pengguna sistem (Admin, Petugas Kesehatan, Kader).
| Kolom | Tipe | Null | Default | Constraint / Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | NO | AUTO_INCREMENT | PK |
| `name` | `VARCHAR(120)` | NO | — | Nama lengkap |
| `username` | `VARCHAR(60)` | NO | — | `UNIQUE` (`uq_users_username`), huruf kecil/angka/titik/underscore |
| `email` | `VARCHAR(120)` | YES | NULL | `UNIQUE` (`uq_users_email`) |
| `phone` | `VARCHAR(25)` | YES | NULL | Format E.164 atau lokal bersih |
| `password_hash` | `VARCHAR(255)` | NO | — | Hash Argon2id / bcrypt (dilarang plaintext) |
| `status` | `ENUM('active','inactive','suspended')` | NO | `'active'` | INDEX `ix_users_status` |
| `last_login_at` | `DATETIME` | YES | NULL | UTC |
| `created_at` | `DATETIME` | NO | UTC NOW | — |
| `updated_at` | `DATETIME` | NO | UTC NOW | Auto-update |
| `deleted_at` | `DATETIME` | YES | NULL | Soft delete; INDEX `ix_users_deleted_at` |

#### `roles` *(sudah diimplementasikan pada Fase 1)*
| Kolom | Tipe | Null | Default | Constraint / Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | NO | AUTO_INCREMENT | PK |
| `name` | `VARCHAR(50)` | NO | — | `UNIQUE`: `admin`, `petugas_kesehatan`, `kader` |
| `description` | `VARCHAR(255)` | YES | NULL | Deskripsi peran |
| `created_at` | `DATETIME` | NO | UTC NOW | — |

#### `permissions`
| Kolom | Tipe | Null | Default | Constraint / Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | NO | AUTO_INCREMENT | PK |
| `name` | `VARCHAR(80)` | NO | — | `UNIQUE`, format `<module>:<action>` |
| `module` | `VARCHAR(40)` | NO | — | INDEX `ix_permissions_module` |
| `description` | `VARCHAR(255)` | YES | NULL | — |
| `created_at` | `DATETIME` | NO | UTC NOW | — |

#### `user_roles`
- PK komposit: `(user_id, role_id)`
- FK `user_id -> users(id) ON DELETE CASCADE`
- FK `role_id -> roles(id) ON DELETE RESTRICT`
- FK `assigned_by -> users(id) ON DELETE SET NULL`
- Kolom: `assigned_at DATETIME NOT NULL`

#### `role_permissions`
- PK komposit: `(role_id, permission_id)`
- FK `role_id -> roles(id) ON DELETE CASCADE`
- FK `permission_id -> permissions(id) ON DELETE CASCADE`

#### `refresh_tokens`
Menyimpan daftar refresh token aktif agar mendukung rotasi dan *revocation* saat logout.
- `id INT PK`, `user_id INT NOT NULL FK -> users(id) ON DELETE CASCADE`
- `token_jti VARCHAR(64) NOT NULL UNIQUE`
- `device_info VARCHAR(255) NULL`
- `expires_at DATETIME NOT NULL`, `revoked_at DATETIME NULL`, `created_at DATETIME NOT NULL`
- Index: `ix_refresh_tokens_user_id (user_id)`, `ix_refresh_tokens_expires_at (expires_at)`

#### `login_attempts`
Mendukung rate limiting dan audit percobaan login password maupun wajah.
- `id BIGINT PK`, `identifier VARCHAR(120) NOT NULL`, `user_id INT NULL FK -> users(id) ON DELETE SET NULL`
- `method ENUM('password','face') NOT NULL`
- `ip_address VARCHAR(45) NOT NULL`, `user_agent VARCHAR(255) NULL`
- `success BOOLEAN NOT NULL`, `failure_reason VARCHAR(100) NULL`, `created_at DATETIME NOT NULL`
- Index: `ix_login_attempts_identifier_created (identifier, created_at)`, `ix_login_attempts_ip_created (ip_address, created_at)`

#### `face_templates`
Menyimpan template biometrik wajah terenkripsi. **Citra mentah wajah tidak wajib disimpan permanen** kecuali ada persetujuan eksplisit terpisah.
- `id INT PK`, `user_id INT NOT NULL FK -> users(id) ON DELETE CASCADE`
- `model_name VARCHAR(80) NOT NULL`, `model_version VARCHAR(40) NOT NULL`
- `encrypted_embedding MEDIUMBLOB NOT NULL` (AES-256-GCM / Fernet dengan kunci di env/secret manager)
- `encryption_key_version VARCHAR(20) NOT NULL`
- `quality_score DECIMAL(5,4) NULL` (0.0000–1.0000)
- `consent_given_at DATETIME NOT NULL`, `consent_version VARCHAR(20) NOT NULL`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `expires_at DATETIME NULL` (kebijakan retensi; dapat diperbarui/dihapus pengguna)
- `revoked_at DATETIME NULL`, `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`
- Index: `ix_face_templates_user_active (user_id, is_active)`

#### `audit_logs`
Bersifat **append-only** (tidak diubah atau dihapus oleh aplikasi operasional).
- `id BIGINT PK`, `user_id INT NULL FK -> users(id) ON DELETE SET NULL`
- `action VARCHAR(80) NOT NULL` (mis. `child.create`, `measurement.correct`, `face.revoke`)
- `entity_type VARCHAR(50) NOT NULL`, `entity_id VARCHAR(64) NULL`
- `before_data JSON NULL`, `after_data JSON NULL` (field rahasia seperti `password_hash` & `encrypted_embedding` wajib di-*redact*)
- `ip_address VARCHAR(45) NULL`, `user_agent VARCHAR(255) NULL`, `request_id VARCHAR(64) NULL`
- `created_at DATETIME NOT NULL`
- Index: `ix_audit_logs_entity (entity_type, entity_id)`, `ix_audit_logs_user_created (user_id, created_at)`, `ix_audit_logs_created_at (created_at)`

---

### 2.2 Domain Master Data & Posyandu

#### `posyandu`
- `id INT PK`, `code VARCHAR(30) NOT NULL UNIQUE`, `name VARCHAR(120) NOT NULL`
- `address VARCHAR(255) NOT NULL`, `rt_rw VARCHAR(20) NULL`, `kelurahan VARCHAR(80) NULL`, `kecamatan VARCHAR(80) NULL`
- `status ENUM('active','inactive') NOT NULL DEFAULT 'active'`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`, `deleted_at DATETIME NULL`
- Index: `ix_posyandu_status_deleted (status, deleted_at)`, `ix_posyandu_name (name)`

#### `cadres`
Penugasan user sebagai kader pada suatu posyandu (mendukung riwayat perpindahan penugasan).
- `id INT PK`
- `user_id INT NOT NULL FK -> users(id) ON DELETE RESTRICT`
- `posyandu_id INT NOT NULL FK -> posyandu(id) ON DELETE RESTRICT`
- `position ENUM('ketua','sekretaris','bendahara','anggota') NOT NULL DEFAULT 'anggota'`
- `assigned_from DATE NOT NULL`, `assigned_until DATE NULL`
- `status ENUM('active','inactive') NOT NULL DEFAULT 'active'`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`
- Index: `ix_cadres_posyandu_status (posyandu_id, status)`, `ix_cadres_user_status (user_id, status)`

#### `parents`
- `id INT PK`, `nik VARCHAR(16) NULL UNIQUE` (16 digit numerik; opsional untuk kemudahan input awal)
- `full_name VARCHAR(120) NOT NULL`, `relationship ENUM('ibu','ayah','wali') NOT NULL DEFAULT 'ibu'`
- `phone VARCHAR(25) NULL`, `address VARCHAR(255) NULL`, `rt_rw VARCHAR(20) NULL`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`, `deleted_at DATETIME NULL`
- Index: `ix_parents_full_name (full_name)`, `ix_parents_phone (phone)`

#### `children`
- `id INT PK`
- `parent_id INT NOT NULL FK -> parents(id) ON DELETE RESTRICT`
- `posyandu_id INT NOT NULL FK -> posyandu(id) ON DELETE RESTRICT`
- `nik VARCHAR(16) NULL UNIQUE`
- `full_name VARCHAR(120) NOT NULL`, `birth_date DATE NOT NULL`, `gender ENUM('L','P') NOT NULL`
- `birth_weight_kg DECIMAL(4,2) NULL` (0.30–10.00 kg), `birth_length_cm DECIMAL(5,2) NULL` (20.00–70.00 cm)
- `birth_order SMALLINT NULL`
- `status ENUM('active','graduated','moved','deceased') NOT NULL DEFAULT 'active'`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`, `deleted_at DATETIME NULL`
- Index: `ix_children_posyandu_status (posyandu_id, status)`, `ix_children_parent_id (parent_id)`, `ix_children_full_name (full_name)`, `ix_children_birth_date (birth_date)`

---

### 2.3 Domain Kunjungan dan Layanan Kesehatan

#### `visits`
- `id INT PK`
- `child_id INT NOT NULL FK -> children(id) ON DELETE RESTRICT`
- `posyandu_id INT NOT NULL FK -> posyandu(id) ON DELETE RESTRICT`
- `cadre_id INT NULL FK -> cadres(id) ON DELETE SET NULL`
- `recorded_by INT NOT NULL FK -> users(id) ON DELETE RESTRICT`
- `visit_date DATE NOT NULL`, `notes TEXT NULL`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`
- Index: `ix_visits_child_date (child_id, visit_date)`, `ix_visits_posyandu_date (posyandu_id, visit_date)`

#### `measurements`
Mendukung jejak koreksi data tanpa menghapus catatan historis (`correction_of_id`).
- `id INT PK`
- `child_id INT NOT NULL FK -> children(id) ON DELETE RESTRICT`
- `visit_id INT NULL FK -> visits(id) ON DELETE SET NULL`
- `posyandu_id INT NOT NULL FK -> posyandu(id) ON DELETE RESTRICT`
- `recorded_by INT NOT NULL FK -> users(id) ON DELETE RESTRICT`
- `weight_kg DECIMAL(5,2) NOT NULL` (validasi: `0.50`–`50.00` kg)
- `height_cm DECIMAL(5,2) NOT NULL` (validasi: `30.00`–`150.00` cm)
- `measurement_position ENUM('terlentang','berdiri') NOT NULL`
- `head_circumference_cm DECIMAL(5,2) NULL` (validasi: `20.00`–`70.00` cm)
- `measured_at DATETIME NOT NULL` (UTC)
- `correction_of_id INT NULL FK -> measurements(id) ON DELETE SET NULL`
- `correction_reason VARCHAR(255) NULL`
- `notes TEXT NULL`, `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`
- Index: `ix_measurements_child_measured (child_id, measured_at)`, `ix_measurements_posyandu_measured (posyandu_id, measured_at)`, `ix_measurements_visit_id (visit_id)`

#### `examinations`
- `id INT PK`
- `child_id INT NOT NULL FK -> children(id) ON DELETE RESTRICT`
- `visit_id INT NULL FK -> visits(id) ON DELETE SET NULL`
- `examiner_id INT NOT NULL FK -> users(id) ON DELETE RESTRICT`
- `examined_at DATETIME NOT NULL` (UTC)
- `complaint TEXT NULL`, `findings TEXT NOT NULL`
- `nutrition_status ENUM('gizi_baik','gizi_kurang','gizi_buruk','gizi_lebih','risiko_stunting','belum_dinilai') NOT NULL DEFAULT 'belum_dinilai'`
- `follow_up TEXT NULL`, `referral_required BOOLEAN NOT NULL DEFAULT FALSE`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`
- Index: `ix_examinations_child_examined (child_id, examined_at)`, `ix_examinations_nutrition_status (nutrition_status)`, `ix_examinations_visit_id (visit_id)`

#### `immunizations`
- `id INT PK`
- `child_id INT NOT NULL FK -> children(id) ON DELETE RESTRICT`
- `visit_id INT NULL FK -> visits(id) ON DELETE SET NULL`
- `officer_id INT NOT NULL FK -> users(id) ON DELETE RESTRICT`
- `vaccine_name VARCHAR(80) NOT NULL`, `dose_number SMALLINT NULL`, `batch_number VARCHAR(60) NULL`
- `administered_at DATE NOT NULL`, `next_due_date DATE NULL`, `notes TEXT NULL`
- `created_at DATETIME NOT NULL`, `updated_at DATETIME NOT NULL`
- Index: `ix_immunizations_child_date (child_id, administered_at)`, `ix_immunizations_vaccine_date (vaccine_name, administered_at)`, `ix_immunizations_next_due (next_due_date)`

---

## 3. Kebijakan Penghapusan & Retensi Data

| Kategori Tabel | Strategi Penghapusan | Alasan |
| :--- | :--- | :--- |
| `users`, `posyandu`, `parents`, `children` | **Soft delete** (`deleted_at`) + `ON DELETE RESTRICT` | Menjaga integritas histori pelayanan kesehatan & laporan historis. |
| `visits`, `measurements`, `examinations`, `immunizations` | **Immutable / koreksi tercatat** (`correction_of_id`) | Data medis balita tidak boleh hilang tanpa jejak; koreksi disimpan sebagai entri baru atau tercatat di `audit_logs`. |
| `audit_logs` | **Append-only** | Kepatuhan audit perubahan data sensitif. |
| `face_templates` | **Hard delete / revoke** saat diminta pengguna atau masa retensi berakhir | Prinsip minimalisasi dan hak hapus data biometrik. |
| `refresh_tokens`, `login_attempts` | Pembersihan berkala (mis. token kedaluwarsa > 30 hari, log percobaan > 90 hari) | Menjaga ukuran tabel dan efisiensi index. |

---

## 4. Matriks Hak Akses Awal (RBAC)

| Modul / Permission | `admin` | `petugas_kesehatan` | `kader` |
| :--- | :---: | :---: | :---: |
| `users:manage`, `roles:manage`, `audit_logs:read` | ✅ | ❌ | ❌ |
| `posyandu:read` | ✅ | ✅ | ✅ (terbatas tugas) |
| `posyandu:manage`, `cadres:manage` | ✅ | ❌ | ❌ |
| `parents:read`, `parents:write` | ✅ | ✅ | ✅ |
| `children:read`, `children:write` | ✅ | ✅ | ✅ |
| `visits:read`, `visits:write` | ✅ | ✅ | ✅ |
| `measurements:read`, `measurements:write` | ✅ | ✅ | ✅ |
| `measurements:correct` | ✅ | ✅ | ❌ (ajukan koreksi) |
| `examinations:read` | ✅ | ✅ | ✅ (ringkas) |
| `examinations:write` | ✅ | ✅ | ❌ |
| `immunizations:read` | ✅ | ✅ | ✅ |
| `immunizations:write` | ✅ | ✅ | ❌ |
| `reports:read` | ✅ | ✅ | ✅ (ringkas posyandu) |
| `face_template:self_manage` | ✅ | ✅ | ✅ |
| `face_template:revoke_any` | ✅ | ❌ | ❌ |
