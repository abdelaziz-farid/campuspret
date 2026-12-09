import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.loan.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();

  const hash = (p: string) => bcrypt.hashSync(p, 10);

  await prisma.user.createMany({
    data: [
      { email: "admin@campus.ma", name: "Admin", passwordHash: hash("admin123"), role: "ADMIN" },
      { email: "etudiant1@campus.ma", name: "Etudiant Un", passwordHash: hash("etud123"), role: "STUDENT" },
      { email: "etudiant2@campus.ma", name: "Etudiant Deux", passwordHash: hash("etud123"), role: "STUDENT" },
    ],
  });

  await prisma.item.createMany({
    data: [
      { name: "Dell Latitude 5540", category: "LAPTOP" },
      { name: "MacBook Air M2", category: "LAPTOP" },
      { name: "Canon EOS 250D", category: "CAMERA" },
      { name: "Sony ZV-E10", category: "CAMERA" },
      { name: "Micro Rode NT-USB", category: "AUDIO" },
      { name: "Casque Sony WH-1000XM4", category: "AUDIO" },
    ],
  });

  console.log("Seed terminé : 1 admin, 2 étudiants, 6 objets");
}

main().finally(() => prisma.$disconnect());