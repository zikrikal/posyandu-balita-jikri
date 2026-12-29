# Database Documentation & Seeds

Migrasi database dikelola terpusat di `services/api/migrations/` menggunakan Flask-Migrate (Alembic) agar tidak terjadi duplikasi migrasi.

## Dokumen Fase 2
- [ERD.md](./ERD.md) — Diagram ERD (`erDiagram`), spesifikasi 17 tabel MySQL (`utf8mb4_unicode_ci`), relasi FK, index, kebijakan penghapusan/retensi, dan matriks RBAC awal.

Folder ini juga digunakan untuk skrip seed operasional tambahan.
