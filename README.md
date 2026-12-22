# Q&A Forum API (`qa-forum-api`)

REST API sederhana untuk aplikasi forum tanya jawab (Q&A) yang dibangun menggunakan NestJS 12 (ESM), TypeScript, Prisma 7, dan PostgreSQL.

Seluruh endpoint menggunakan global prefix `/api`, dan dokumentasi interaktif tersedia melalui Swagger UI di `/api/docs`.

## Fitur Utama

- Registrasi dan login pengguna dengan password ter-hash menggunakan `bcrypt` (salt rounds: 10).
- Autentikasi berbasis JWT (`Authorization: Bearer <accessToken>`) dengan masa berlaku token 2 hari.
- Pengambilan profil pengguna berdasarkan ID (tanpa mengekspos password).
- Operasi CRUD untuk thread dengan validasi kepemilikan (hanya pemilik thread yang dapat mengubah atau menghapus thread miliknya).
- Validasi payload global menggunakan `ValidationPipe` (`whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`).
- Dokumentasi API otomatis dengan Swagger UI (`@nestjs/swagger`).

## Teknologi yang Digunakan

- **Framework**: NestJS 12 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/swagger`)
- **Bahasa & Modul**: TypeScript 6 dengan mode ESM (`"type": "module"`)
- **Database & ORM**: PostgreSQL dan Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`, `pg`, `prisma`)
- **Validasi DTO**: `class-validator` dan `class-transformer`
- **Keamanan & Autentikasi**: `@nestjs/jwt` dan `bcrypt` (guard autentikasi saat ini menggunakan custom `AuthGuard` berbasis `JwtService`; paket `@nestjs/passport`, `passport`, dan `passport-jwt` juga terpasang di `dependencies` namun belum digunakan)
- **Pengujian**: Vitest 4, Supertest, `@vitest/coverage-v8`
- **Linting & Formatting**: Oxlint (`oxlint --type-aware`) dan Prettier

## Struktur Proyek

```text
.
├── prisma/
│   ├── migrations/
│   │   └── 20261221194550_init/
│   │       └── migration.sql
│   └── schema.prisma
├── src/
│   ├── auth/
│   │   ├── dto/
│   │   │   ├── login.dto.ts
│   │   │   └── register.dto.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.guard.ts
│   │   ├── auth.module.ts
│   │   └── auth.service.ts
│   ├── generated/
│   │   └── prisma/             # Hasil generate Prisma Client
│   ├── prisma/
│   │   ├── prisma.module.ts    # Modul global Prisma
│   │   └── prisma.service.ts   # Koneksi PrismaClient dengan adapter PostgreSQL
│   ├── threads/
│   │   ├── dto/
│   │   │   ├── create.dto.ts
│   │   │   └── update.dto.ts
│   │   ├── threads.controller.ts
│   │   ├── threads.module.ts
│   │   └── threads.service.ts
│   ├── users/
│   │   ├── users.controller.ts
│   │   ├── users.module.ts
│   │   └── users.service.ts
│   ├── app.controller.ts       # File starter bawaan (tidak diregistrasikan di AppModule)
│   ├── app.service.ts          # File starter bawaan (tidak diregistrasikan di AppModule)
│   ├── app.module.ts
│   └── main.ts
├── test/
│   └── app.e2e-spec.ts
├── nest-cli.json
├── package.json
├── prisma.config.ts
├── tsconfig.json
├── vitest.config.ts
└── vitest.config.e2e.ts
```

## Skema Database

Didefinisikan di [prisma/schema.prisma](prisma/schema.prisma):

- **User**
  - `id`: `String` (UUID, Primary Key)
  - `username`: `String`
  - `email`: `String` (Unique)
  - `password`: `String` (disimpan dalam bentuk hash bcrypt)
  - `createdAt`: `DateTime` (default `now()`)
  - `threads`: relasi one-to-many ke `Thread`

- **Thread**
  - `id`: `String` (UUID, Primary Key)
  - `title`: `String`
  - `content`: `String`
  - `userId`: `String` (Foreign Key ke `User.id`)
  - `user`: relasi ke `User`
  - `createdAt`: `DateTime` (default `now()`)
  - `updatedAt`: `DateTime` (`@updatedAt`)

Prisma Client di-generate ke direktori `src/generated/prisma` dan terhubung ke PostgreSQL melalui `@prisma/adapter-pg` pada `PrismaService`.

## Variabel Lingkungan

Buat file `.env` di root proyek dengan variabel berikut:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
JWT_SECRET="ganti-dengan-secret-key-yang-kuat"
PORT=3000
```

Keterangan:
- `DATABASE_URL`: connection string PostgreSQL yang digunakan oleh `prisma.config.ts` dan `PrismaService`.
- `JWT_SECRET`: kunci rahasia untuk menandatangani dan memverifikasi JWT di `AuthModule` (jika tidak diisi, fallback default adalah `'secretkey'`).
- `PORT`: port server HTTP (opsional, default `3000`).

## Cara Menjalankan

### Prasyarat

- Node.js dan npm
- PostgreSQL aktif

### Langkah Setup

1. Install dependencies:

```bash
npm install
```

2. Buat file `.env` sesuai bagian [Variabel Lingkungan](#variabel-lingkungan).

3. Generate Prisma Client dan jalankan migrasi database:

```bash
npx prisma generate
npx prisma migrate deploy
```

Untuk lingkungan development lokal yang membuat atau menerapkan migrasi baru:

```bash
npx prisma migrate dev
```

4. Jalankan aplikasi:

```bash
# Development (watch mode)
npm run start:dev

# Development standar
npm run start

# Production
npm run build
npm run start:prod
```

5. Buka dokumentasi Swagger UI di browser:

```text
http://localhost:3000/api/docs
```

## Daftar Endpoint API

Base URL default: `http://localhost:3000/api`

### Auth (`/api/auth`)

| Method | Endpoint | Auth | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Tidak | Mendaftarkan pengguna baru. Mengembalikan `id`, `username`, `email`, dan `createdAt`. Mengembalikan `409 Conflict` jika email sudah terdaftar. |
| `POST` | `/api/auth/login` | Tidak | Login menggunakan `email` dan `password`. Mengembalikan `id`, `username`, `email`, dan `accessToken`. Mengembalikan `401 Unauthorized` jika kredensial salah. |

Validasi body:
- `RegisterDto`: `username` (wajib, string, di-trim), `email` (wajib, format email valid), `password` (wajib, string, minimal 6 karakter).
- `LoginDto`: `email` (wajib, string, di-trim, format email valid), `password` (wajib, string).

Contoh request register:

```json
{
  "username": "budi",
  "email": "budi@example.com",
  "password": "password123"
}
```

Contoh request login:

```json
{
  "email": "budi@example.com",
  "password": "password123"
}
```

### Users (`/api/users`)

| Method | Endpoint | Auth | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/users/:id` | Tidak | Mengambil data pengguna berdasarkan ID (`id`, `username`, `email`, `createdAt`). Mengembalikan `404 Not Found` jika pengguna tidak ditemukan. |

### Threads (`/api/threads`)

| Method | Endpoint | Auth | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/api/threads` | Bearer JWT | Membuat thread baru milik pengguna yang sedang login. |
| `GET` | `/api/threads` | Tidak | Mengambil seluruh daftar thread. |
| `GET` | `/api/threads/my-threads` | Bearer JWT | Mengambil seluruh thread milik pengguna yang sedang login. |
| `GET` | `/api/threads/:id` | Tidak | Mengambil detail thread berdasarkan ID. Mengembalikan `404 Not Found` jika tidak ditemukan. |
| `PUT` | `/api/threads/:id` | Bearer JWT | Memperbarui thread berdasarkan ID. Mengembalikan `403 Forbidden` jika bukan pemilik thread. |
| `DELETE` | `/api/threads/:id` | Bearer JWT | Menghapus thread berdasarkan ID. Mengembalikan `403 Forbidden` jika bukan pemilik thread. |

Validasi body:
- `CreateThreadDto`: `title` (wajib, string, di-trim, maksimal 20 karakter), `content` (wajib, string, di-trim, maksimal 100 karakter).
- `UpdateThreadsDto`: menggunakan `PartialType(CreateThreadDto)`, sehingga `title` dan `content` bersifat opsional dengan batas validasi yang sama.

Contoh request membuat thread:

```json
{
  "title": "Cara pakai Prisma",
  "content": "Bagaimana cara setup adapter PostgreSQL di Prisma 7?"
}
```

Untuk endpoint yang membutuhkan autentikasi, sertakan header berikut:

```text
Authorization: Bearer <accessToken>
```

Pada payload JWT yang diterbitkan oleh `/api/auth/login`, klaim `sub` berisi `user.id` dan `email` berisi `user.email`.

## Daftar Script npm

| Script | Perintah | Keterangan |
| --- | --- | --- |
| `npm run build` | `nest build` | Compile TypeScript ke folder `dist/` |
| `npm run start` | `nest start` | Menjalankan aplikasi |
| `npm run start:dev` | `nest start --watch` | Menjalankan aplikasi dalam watch mode |
| `npm run start:debug` | `nest start --debug --watch` | Menjalankan aplikasi dalam mode debug |
| `npm run start:prod` | `node dist/main` | Menjalankan hasil build production |
| `npm run lint` | `oxlint --type-aware src/ test/` | Menjalankan linter pada `src/` dan `test/` |
| `npm run format` | `prettier --write "src/**/*.ts" "test/**/*.ts"` | Memformat kode sumber dan test |
| `npm run test` | `vitest run` | Menjalankan unit test |
| `npm run test:watch` | `vitest` | Menjalankan unit test dalam watch mode |
| `npm run test:cov` | `vitest run --coverage` | Menjalankan unit test dengan laporan coverage |
| `npm run test:debug` | `vitest --inspect-brk --no-file-parallelism` | Menjalankan unit test dalam mode debug |
| `npm run test:e2e` | `vitest run --config ./vitest.config.e2e.ts` | Menjalankan e2e test |

## Catatan

- `src/app.controller.ts` dan `src/app.service.ts` masih merupakan file bawaan template NestJS dan tidak didaftarkan di `AppModule`.
- Berkas pengujian (`*.spec.ts` dan `test/app.e2e-spec.ts`) sebagian besar masih berupa kerangka bawaan NestJS CLI dan belum dilengkapi mock `PrismaService`/`JwtService` maupun skenario uji untuk endpoint `auth`, `users`, dan `threads`.
- `AuthModule` membaca `process.env.JWT_SECRET` langsung saat registrasi modul. Pastikan variabel lingkungan sudah termuat sebelum proses dijalankan.
- Proyek ini berstatus `private: true` dengan lisensi `UNLICENSED` pada `package.json`.
