export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  inventory?: number;
  previousPrice?: number;
  rating: number;
  reviewCount: number;
  seller: string;
  country: string;
  image: string;
  badge?: string;
  description: string;
};

export type CartLine = { product: Product; quantity: number };

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "BUYER" | "SELLER" | "ADMIN";
};
