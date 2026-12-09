import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed categories.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const categories = ["Fashion", "Home & Living", "Beauty", "Handmade", "Accessories"];
const countryReferences = [
  { code: "BD", name: "Bangladesh", defaultCurrency: "BDT" },
  { code: "DE", name: "Germany", defaultCurrency: "EUR" },
  { code: "IN", name: "India", defaultCurrency: "INR" },
  { code: "PK", name: "Pakistan", defaultCurrency: "PKR" },
  { code: "SA", name: "Saudi Arabia", defaultCurrency: "SAR" },
  { code: "AE", name: "United Arab Emirates", defaultCurrency: "AED" },
  { code: "GB", name: "United Kingdom", defaultCurrency: "GBP" },
  { code: "US", name: "United States", defaultCurrency: "USD" },
];

async function main() {
  for (const name of categories) {
    const slug = name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.category.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
  for (const country of countryReferences) {
    await prisma.country.upsert({
      where: { code: country.code },
      update: { name: country.name, defaultCurrency: country.defaultCurrency },
      create: country,
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Unable to seed marketplace categories.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
