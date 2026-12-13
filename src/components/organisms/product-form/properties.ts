import type { ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { Product } from "../../../types";

export interface ProductFormValues {
  name: string;
  sku: string;
  description: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  active: boolean;
}

export interface FormSectionHeaderProps {
  icon: ReactNode;
  title: string;
  description: string;
}

export interface ProductFormProps {
  product?: Product;
  onSave: (values: ProductFormValues) => void;
  onCancel: () => void;
}

export interface ProductFormViewProps extends ProductFormProps {
  form: UseFormReturn<ProductFormValues>;
  submitted: boolean;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
  onLeave: () => void;
}
