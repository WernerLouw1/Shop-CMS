import { describe, expect, it } from "vitest";
import { formatMargin, productSchema, readFormNumber } from "./product-form.utils";

const validProduct = {
  name: "Desk lamp",
  sku: "HOME-LAMP-1",
  description: "A compact lamp for a desk.",
  category: "Homeware",
  costPrice: 80,
  sellingPrice: 100,
  stock: 4,
  minStock: 2,
  active: true,
};

describe("productSchema", () => {
  it("accepts a product whose selling price covers the cost", () => {
    expect(productSchema.parse(validProduct)).toEqual(validProduct);
  });

  it("rejects a negative stock quantity", () => {
    const result = productSchema.safeParse({ ...validProduct, stock: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects a selling price below the cost price", () => {
    const result = productSchema.safeParse({ ...validProduct, sellingPrice: 40 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === "sellingPrice")).toBe(true);
    }
  });
});

describe("readFormNumber", () => {
  it("keeps an empty field empty", () => {
    expect(readFormNumber("")).toBeUndefined();
    expect(readFormNumber("  ")).toBeUndefined();
  });

  it("reads a typed number", () => {
    expect(readFormNumber("12.5")).toBe(12.5);
  });
});

describe("formatMargin", () => {
  it("calculates the margin from the two prices", () => {
    expect(formatMargin(80, 100)).toBe(20);
  });

  it("does not divide by a zero selling price", () => {
    expect(formatMargin(80, 0)).toBeNull();
    expect(formatMargin(undefined, undefined)).toBeNull();
  });
});
