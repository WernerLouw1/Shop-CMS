import type { ReactNode } from "react";
import type { Control, UseFormReturn } from "react-hook-form";
import type { Product } from "../../../types";
import type { ProductFormValues } from "./product-form.utils";

export type { ProductFormValues };

export interface FormSectionHeaderProps {
  icon: ReactNode;
  title: string;
  description: string;
}

export interface ProductFormProps {
  product?: Product;
  onSave: (values: ProductFormValues) => void | Promise<void>;
  onCancel: () => void;
}

export interface ProductFormViewProps extends ProductFormProps {
  form: UseFormReturn<ProductFormValues>;
  submitted: boolean;
  saveError: string | null;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
  onLeave: () => void;
}

export interface PriceMarginProps {
  control: Control<ProductFormValues>;
}
