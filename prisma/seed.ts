import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import * as bcrypt from "bcrypt";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("password123", 10);

  // Membuat user pertama
  const john = await prisma.user.upsert({
    where: { email: "john@example.com" },
    update: {},
    create: {
      username: "johndoe",
      email: "john@example.com",
      password,
    },
  });

  // Membuat user kedua
  const jane = await prisma.user.upsert({
    where: { email: "jane@example.com" },
    update: {},
    create: {
      username: "janedoe",
      email: "jane@example.com",
      password,
    },
  });

  // Membuat thread milik John
  const johnThread = await prisma.thread.findFirst({
    where: {
      title: "Learning NestJS",
      userId: john.id,
    },
  });

  if (!johnThread) {
    await prisma.thread.create({
      data: {
        title: "Learning NestJS",
        content: "How do I structure a NestJS application?",
        userId: john.id,
      },
    });
  }

  // Membuat thread milik Jane
  const janeThread = await prisma.thread.findFirst({
    where: {
      title: "Learning Prisma",
      userId: jane.id,
    },
  });

  if (!janeThread) {
    await prisma.thread.create({
      data: {
        title: "Learning Prisma",
        content: "How do I define relations in Prisma?",
        userId: jane.id,
      },
    });
  }

  console.log("Seed berhasil dijalankan!");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });