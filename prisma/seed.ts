import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create default tags
  const tags = [
    { name: "Before", color: "#ef4444" },
    { name: "After", color: "#22c55e" },
    { name: "In Progress", color: "#f59e0b" },
    { name: "Issue", color: "#dc2626" },
    { name: "Complete", color: "#16a34a" },
    { name: "Electrical", color: "#8b5cf6" },
    { name: "Plumbing", color: "#0ea5e9" },
    { name: "HVAC", color: "#06b6d4" },
    { name: "Structural", color: "#6366f1" },
    { name: "Safety", color: "#ec4899" },
  ];

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: {},
      create: tag,
    });
  }

  console.log("Seed data created successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
