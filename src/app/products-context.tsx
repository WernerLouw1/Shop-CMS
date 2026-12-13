import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { initialProducts } from "../data";
import type { Product } from "../types";
import type { ProductFormValues } from "../components/organisms/product-form";
import { productSchema } from "../components/organisms/product-form/product-form.utils";

interface ProductsContextValue {
  products: Product[];
  notice: string;
  clearNotice: () => void;
  createProduct: (values: ProductFormValues) => void;
  updateProduct: (id: number, values: ProductFormValues) => void;
  deleteProduct: (id: number) => void;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [notice, setNotice] = useState("");

  const value = useMemo<ProductsContextValue>(
    () => ({
      products,
      notice,
      clearNotice: () => setNotice(""),
      createProduct: (values) => {
        const parsed = productSchema.parse(values);
        setProducts((items) => [
          {
            ...parsed,
            id: Math.max(0, ...items.map((item) => item.id)) + 1,
            status: parsed.active ? "Active" : "Inactive",
            addedAt: new Date().toISOString().slice(0, 10),
          },
          ...items,
        ]);
        setNotice("Product created successfully.");
      },
      updateProduct: (id, values) => {
        const parsed = productSchema.parse(values);
        setProducts((items) =>
          items.map((item) =>
            item.id === id
              ? { ...item, ...parsed, status: parsed.active ? "Active" : "Inactive" }
              : item,
          ),
        );
        setNotice("Product updated successfully.");
      },
      deleteProduct: (id) => {
        setProducts((items) => items.filter((item) => item.id !== id));
        setNotice("Product deleted successfully.");
      },
    }),
    [notice, products],
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }
  return context;
}
