import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ConfirmationDialog } from "../confirmation-dialog";
import { productFormMessages as messages } from "./messages";
import { productSchema, type ProductFormValues } from "./product-form.utils";
import type { ProductFormProps } from "./properties";
import { ProductFormView } from "./product-form-view";

export function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      sku: product?.sku ?? "",
      description: product?.description ?? "",
      category: product?.category ?? "",
      costPrice: product?.costPrice,
      sellingPrice: product?.sellingPrice,
      stock: product?.stock,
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
    setSaveError(null);
    try {
      await onSave(values);
      setSubmitted(true);
    } catch {
      setSaveError(messages.saveFailed);
    }
  });
  return (
    <>
      <ProductFormView
        product={product}
        onSave={onSave}
        onCancel={onCancel}
        form={form}
        submitted={submitted}
        saveError={saveError}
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
