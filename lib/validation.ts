import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254),
  password: z.string().min(10).max(128),
});

export const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(5000),
  categoryId: z.string().min(1),
  price: z.number().positive().max(1000000),
  inventory: z.number().int().nonnegative().max(1000000),
  imageUrl: z.url().max(2048).optional(),
});

export const addressInputSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().transform((value) => value || undefined),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().max(100).optional().transform((value) => value || undefined),
  postalCode: z.string().trim().max(30).optional().transform((value) => value || undefined),
  country: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(40).optional().transform((value) => value || undefined),
  isDefault: z.boolean().optional(),
});

export const checkoutInputSchema = z.object({
  addressId: z.string().min(1).max(100),
  items: z.array(z.object({
    productId: z.string().min(1).max(100),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(50),
}).refine((value) => new Set(value.items.map((item) => item.productId)).size === value.items.length, {
  message: "Each product may only appear once.",
});
