export type ProductStatus = "Active" | "Inactive";

export interface Product {
  id: number;
  name: string;
  sku: string;
  description: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  status: ProductStatus;
  addedAt: string;
}
