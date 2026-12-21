import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
});

//defineconfig mendifinisikan konfigurasi prisma 
//schema memberitahukan lokasi file schema prisma
//mengambil alamat url database di .env

