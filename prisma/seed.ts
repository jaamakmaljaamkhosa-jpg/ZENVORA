import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed categories.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const categories = ["Fashion", "Home & Living", "Beauty", "Handmade", "Accessories"];

async function main() {
  for (const name of categories) {
    const slug = name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.category.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Unable to seed marketplace categories.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
