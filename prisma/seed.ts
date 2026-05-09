import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({
    where: { email: "admin@cocapp.com" },
  });

  if (!existing) {
    const hashed = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        email: "admin@cocapp.com",
        password: hashed,
        role: Role.ADMIN,
      },
    });
    console.log("Admin user created: admin@cocapp.com / admin123");
  } else {
    console.log("Admin user already exists.");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
