import { z } from "zod";
import { productFormMessages as messages } from "./messages";

const validation = messages.validation;

export const productSchema = z
  .object({
    name: z.string().trim().min(2, validation.name),
    sku: z
      .string()
      .trim()
      .min(3, validation.sku)
      .regex(/^[A-Za-z0-9-]+$/, validation.skuFormat),
    description: z.string().trim().min(10, validation.description),
    category: z.string().min(1, validation.category),
    costPrice: z.number({ error: validation.costPrice }).min(0, validation.costPriceMin),
    sellingPrice: z.number({ error: validation.sellingPrice }).min(0, validation.sellingPriceMin),
    stock: z
      .number({ error: validation.stock })
      .int(validation.wholeNumber)
      .min(0, validation.stockMin),
    minStock: z
      .number({ error: validation.minStock })
      .int(validation.wholeNumber)
      .min(0, validation.minStockMin),
    active: z.boolean(),
  })
  .refine((data) => data.sellingPrice >= data.costPrice, {
    message: validation.sellingBelowCost,
    path: ["sellingPrice"],
  });
