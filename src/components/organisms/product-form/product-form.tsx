import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmationDialog } from "../confirmation-dialog";
import { productFormMessages as messages } from "./messages";
import type { ProductFormProps, ProductFormValues } from "./properties";
import { ProductFormView } from "./product-form-view";

const validation = messages.validation;
const productSchema = z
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

export function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      sku: product?.sku ?? "",
      description: product?.description ?? "",
      category: product?.category ?? "",
      costPrice: product?.costPrice ?? 0,
      sellingPrice: product?.sellingPrice ?? 0,
      stock: product?.stock ?? 0,
      minStock: product?.minStock ?? 5,
      active: product?.status !== "Inactive",
    },
  });
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (form.formState.isDirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [form.formState.isDirty]);
  const onLeave = () => (form.formState.isDirty ? setShowConfirm(true) : onCancel());
  const onSubmit = form.handleSubmit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    setSubmitted(true);
    setTimeout(() => onSave(values), 550);
  });
  return (
    <>
      <ProductFormView
        product={product}
        onSave={onSave}
        onCancel={onCancel}
        form={form}
        submitted={submitted}
        onSubmit={onSubmit}
        onLeave={onLeave}
      />
      <ConfirmationDialog
        open={showConfirm}
        title={messages.discardTitle}
        description={messages.discardDescription}
        confirmLabel={messages.discardConfirm}
        destructive
        onCancel={() => setShowConfirm(false)}
        onConfirm={onCancel}
      />
    </>
  );
}
