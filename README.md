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
├── public/
│   └── screenshots/            # Dokumentasi screenshot hasil uji Swagger UI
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

## Daftar Endpoint API

Seluruh endpoint menggunakan prefix `/api`.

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

## Dokumentasi Swagger UI

Berikut tangkapan layar hasil pengujian endpoint melalui Swagger UI (tersimpan di `public/screenshots/`):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/screenshots/postregister.png" width="100%" alt="POST /api/auth/register (201)" />
      <h4>POST /api/auth/register (201)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/postlogin.png" width="100%" alt="POST /api/auth/login (201)" />
      <h4>POST /api/auth/login (201)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/getuserid.png" width="100%" alt="GET /api/users/:id (200)" />
      <h4>GET /api/users/:id (200)</h4>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="public/screenshots/postThread.png" width="100%" alt="POST /api/threads (201)" />
      <h4>POST /api/threads (201)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/postthread401.png" width="100%" alt="POST /api/threads tanpa token (401)" />
      <h4>POST /api/threads Tanpa Token (401)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/tokentidakvalid.png" width="100%" alt="POST /api/threads token tidak valid (401)" />
      <h4>POST /api/threads Token Tidak Valid (401)</h4>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="public/screenshots/getallthreads.png" width="100%" alt="GET /api/threads (200)" />
      <h4>GET /api/threads (200)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/getmythreads.png" width="100%" alt="GET /api/threads/my-threads (200)" />
      <h4>GET /api/threads/my-threads (200)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/getapithreads.png" width="100%" alt="GET /api/threads/:id (200)" />
      <h4>GET /api/threads/:id (200)</h4>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="public/screenshots/threadtidakada.png" width="100%" alt="Thread tidak ditemukan (404)" />
      <h4>Thread Tidak Ditemukan (404)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/patchsukses.png" width="100%" alt="PUT /api/threads/:id (200)" />
      <h4>PUT /api/threads/:id (200)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/error20karakterpatch.png" width="100%" alt="Validasi judul lebih dari 20 karakter (400)" />
      <h4>Validasi Judul &gt; 20 Karakter (400)</h4>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="public/screenshots/bukanpemilikdata.png" width="100%" alt="Update bukan pemilik (403)" />
      <h4>Update Bukan Pemilik (403)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/remove.png" width="100%" alt="DELETE /api/threads/:id (200)" />
      <h4>DELETE /api/threads/:id (200)</h4>
    </td>
    <td align="center" width="33%">
      <img src="public/screenshots/bukanpemilikhapus.png" width="100%" alt="Hapus bukan pemilik (403)" />
      <h4>Hapus Bukan Pemilik (403)</h4>
    </td>
  </tr>
</table>

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5MjNhZTdhOS1jYzUyLTRjYTgtYmJlMi03MDQ4MmE1YjM1OWEiLCJlbWFpbCI6ImpvaG5kb2VAZXhhbXBsZS5jb20iLCJpYXQiOjE3OTc5NzEyMjksImV4cCI6MTc5ODE0NDAyOX0.C6yUCMRtNJ-vyl8IafkDTnElIuRRwGSLLHDflO_3IUg