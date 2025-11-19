import { prisma } from "../src/lib/db";

async function createAdmin() {
  const email = process.argv[2];

  if (!email) {
    console.error("Usage: bun run scripts/create-admin.ts <email>");
    process.exit(1);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`User with email ${email} not found.`);
      process.exit(1);
    }

    await prisma.user.update({
      where: { email },
      data: { role: "ADMIN" },
    });

    console.log(`User ${email} is now an admin!`);
  } catch (error) {
    console.error("Error updating user:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
