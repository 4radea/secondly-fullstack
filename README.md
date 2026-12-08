# Secondly — Fullstack Katalog Barang Bekas

Aplikasi web katalog barang bekas bertema marketplace sederhana. Pengguna dapat menambah produk,
mengubah status produk (Tersedia/Terjual), dan menghapus produk dari katalog.

- **Nama:** Aradea Satria Permana
- **NIM:** 103122400014
- **Tugas:** Bab 10 — Implementasi REST API + PostgreSQL + ORM (Prisma)

## Teknologi

| Bagian | Teknologi |
| :--- | :--- |
| Frontend | React 19 + Vite 8 |
| Backend | NestJS 12 (REST API, DTO Validation, Exception Handling) |
| Database | PostgreSQL |
| ORM | Prisma 6 (`@prisma/client`) |

## Struktur Proyek

```
secondly-fullstack/
├── secondly-frontend/            # Antarmuka katalog produk (React + Vite)
├── secondly-backend/             # REST API NestJS
│   ├── prisma/
│   │   ├── schema.prisma         # Model Prisma (tabel produk)
│   │   ├── migrations/           # Migrasi awal yang sudah dijalankan
│   │   └── seed.mjs              # Data contoh katalog
│   ├── scripts/local-db.mjs      # Menjalankan PostgreSQL lokal
│   └── src/
│       ├── prisma/               # PrismaService + PrismaModule (provider)
│       └── produk/               # Controller, Service, DTO, Entity
└── Screenshots/                  # Bukti tahapan Prisma, pengujian REST API, desktop & mobile
```

## Skema Prisma

`secondly-backend/prisma/schema.prisma`

```prisma
model Produk {
  id        Int      @id @default(autoincrement())
  nama      String   @unique
  kategori  String
  harga     Int
  kondisi   String
  status    String   @default("Tersedia")
  createdAt DateTime @default(now())

  @@map("produk")
}
```

- `id` — primary key auto increment (`SERIAL`)
- `nama` — nama produk, unik (dipakai untuk mendeteksi duplikat → `409 Conflict`)
- `harga` — harga dalam rupiah (`INTEGER`)
- `status` — `Tersedia` (default) atau `Terjual`
- `createdAt` — waktu produk ditambahkan, default `CURRENT_TIMESTAMP`

## Cara Menjalankan Aplikasi

Prasyarat: Node.js 20+ dan npm.

### 1. Siapkan database PostgreSQL

**Opsi A — tanpa instalasi (dipakai pada tugas ini).**
Backend menyertakan script yang menjalankan server PostgreSQL lokal memakai binari Postgres asli
(paket `embedded-postgres`), jadi tidak perlu memasang PostgreSQL secara manual.
Data tersimpan permanen di `secondly-backend/.localdb/pgdata` dan database `secondly` dibuat otomatis.

```bash
cd secondly-backend
npm install
npm run db:start      # biarkan terminal ini tetap terbuka
```

**Opsi B — PostgreSQL yang sudah terpasang (pgAdmin/psql).**
Buat database baru bernama `secondly`, lalu sesuaikan `DATABASE_URL` pada file `secondly-backend/.env`
(contoh tersedia di `.env.example`):

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/secondly?schema=public"
```

### 2. Migrasi & data awal

```bash
cd secondly-backend
npx prisma generate          # membuat Prisma Client
npx prisma migrate dev       # membuat tabel produk di database
npm run db:seed              # mengisi 3 produk contoh
```

### 3. Jalankan backend (port 3000)

```bash
cd secondly-backend
npm run start:dev
```

### 4. Jalankan frontend (port 5173)

```bash
cd secondly-frontend
npm install
npm run dev
```

Buka http://localhost:5173 — frontend akan mengambil data dari `http://localhost:3000/produk`.

## Endpoint REST API

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/produk` | Menampilkan semua produk (terbaru lebih dulu) |
| `GET` | `/produk/statistik` | Statistik katalog: jumlah per status, total nilai, rata-rata, termahal, termurah |
| `GET` | `/produk/:id` | Detail satu produk (`404` jika tidak ada) |
| `POST` | `/produk` | Menambah produk (`400` validasi DTO, `409` nama duplikat) |
| `PATCH` | `/produk/:id` | Memperbarui data/status produk |
| `DELETE` | `/produk/:id` | Menghapus produk |

## Bukti Pengerjaan Tugas 10

### 1. Tabel berhasil dibuat lewat migrasi Prisma

File: `secondly-backend/prisma/migrations/20261208074626_init_produk/migration.sql`
(dihasilkan oleh `npx prisma migrate dev --name init_produk`)

```sql
-- CreateTable
CREATE TABLE "produk" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "harga" INTEGER NOT NULL,
    "kondisi" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Tersedia',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "produk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "produk_nama_key" ON "produk"("nama");
```

### 2. PrismaService sebagai provider

- `src/prisma/prisma.service.ts` — class `PrismaService extends PrismaClient` dengan `onModuleInit()`
  (`$connect`) dan `onModuleDestroy()` (`$disconnect`).
- `src/prisma/prisma.module.ts` — `@Global()` module yang menyediakan dan mengekspor `PrismaService`.
- `src/app.module.ts` — mendaftarkan `PrismaModule` dan `ConfigModule` (untuk membaca `.env`).

### 3. Service memakai Prisma Client, controller tidak diubah

`src/produk/produk.service.ts` sekarang memakai `this.prisma.produk.findMany/findUnique/create/update/delete`,
menggantikan array `daftarProduk` sejak Pekan 9. Signature method tetap sama sehingga
`produk.controller.ts` tidak perlu diubah — satu-satunya penambahan di controller adalah route
opsional `GET /produk/statistik` (nilai tambah pada instruksi nomor 6).

### 4. Data tersimpan permanen (tetap ada setelah server di-restart)

1. `POST /produk` menambahkan produk baru (`id: 4`, "Kamera Mirrorless").
2. `PATCH /produk/4` mengubah statusnya menjadi `Terjual`.
3. Server backend dihentikan lalu dijalankan ulang (`npm run start`).
4. `GET /produk` tetap mengembalikan produk `id: 4` beserta status `Terjual` → data tersimpan di PostgreSQL.

### 5. Endpoint query lanjutan (nilai tambah)

`GET /produk/statistik` memakai `prisma.produk.count({ where })` dan `prisma.produk.aggregate`:

```json
{
  "totalProduk": 4,
  "totalTersedia": 3,
  "totalTerjual": 1,
  "totalNilaiKatalog": 8025000,
  "rataRataHarga": 2006250,
  "hargaTermahal": 4200000,
  "hargaTermurah": 75000
}
```

## Screenshot

### Tahapan implementasi PostgreSQL + Prisma

| Tahap | Perintah | Bukti |
| :--- | :--- | :--- |
| 1. Menjalankan PostgreSQL lokal | `npm run db:start` | ![db:start](./Screenshots/01-db-start.png) |
| 2. Migrasi & mengisi data awal | `npx prisma migrate dev` lalu `npm run db:seed` | ![migrate](./Screenshots/02-migrate-seed.png) |
| 3. Menjalankan Prisma Studio | `npx prisma studio` | ![studio-cli](./Screenshots/03-studio-terminal.png) |
| 4. Data tersimpan di database | buka `http://localhost:5555` | ![studio](./Screenshots/04-prisma-studio.png) |

### Tampilan aplikasi (desktop & mobile)

| Desktop (1440px) | Mobile (390px) |
| :--- | :--- |
| ![Desktop](./Screenshots/desktop.png) | ![Mobile](./Screenshots/mobile.png) |

### Pengujian REST API

| Method | Endpoint | Keterangan | Bukti |
| :--- | :--- | :--- | :--- |
| `GET` | `/produk` | Semua produk | ![GET](./Screenshots/GET.png) |
| `GET` | `/produk/:id` | Detail produk | ![GET ID](./Screenshots/GET-1.png) |
| `POST` | `/produk` | Tambah produk | ![POST](./Screenshots/POST.png) |
| `PATCH` | `/produk/:id` | Ubah status | ![PATCH](./Screenshots/PATCH.png) |
| `DELETE` | `/produk/:id` | Hapus produk | ![DELETE](./Screenshots/DELETE.png) |
| `POST` | `/produk` | Validasi gagal (`400`) | ![400](./Screenshots/BAD%20REQ.png) |
| `POST` | `/produk` | Nama duplikat (`409`) | ![409](./Screenshots/CONFLICT.png) |

## Catatan

- File `.env` dan folder `.localdb/` tidak ikut di-commit (lihat `.gitignore`); gunakan `.env.example`
  sebagai contoh konfigurasi `DATABASE_URL`.
- Script berguna: `npm run db:start` (PostgreSQL lokal), `npm run db:migrate`, `npm run db:seed`,
  `npm run db:studio` (Prisma Studio).
