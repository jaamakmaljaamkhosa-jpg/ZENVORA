import { prisma } from "@/lib/db";
import { products as demoProducts } from "@/lib/products";
import type { Product } from "@/types/marketplace";

export async function getCatalogProducts(): Promise<Product[]> {
  if (!process.env.DATABASE_URL) return demoProducts;

  const records = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      inventory: { gt: 0 },
      shop: { isActive: true, seller: { status: "APPROVED" } },
    },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      price: true,
      inventory: true,
      category: { select: { name: true } },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      shop: { select: { name: true, country: true } },
      _count: { select: { reviews: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return records.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category.name,
    price: Number(product.price),
    inventory: product.inventory,
    rating: 0,
    reviewCount: product._count.reviews,
    seller: product.shop.name,
    country: product.shop.country,
    image: product.images[0]?.url ?? "/product-placeholder.svg",
    description: product.description,
  }));
}

export async function getCatalogProduct(slug: string): Promise<Product | undefined> {
  const catalog = await getCatalogProducts();
  return catalog.find((product) => product.slug === slug);
}
