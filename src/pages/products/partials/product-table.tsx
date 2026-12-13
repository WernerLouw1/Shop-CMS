import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "../../../components/atoms/badge";
import { DataTable, type DataTableColumn } from "../../../components/organisms/data-table";
import type { Product } from "../../../types";

export type ProductSortKey = "name" | "sku" | "category" | "sellingPrice" | "stock" | "status";

interface ProductTableProps {
  products: Product[];
  compact?: boolean;
  sort?: ProductSortKey;
  direction?: "asc" | "desc";
  onSort?: (key: ProductSortKey) => void;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(value);

export function ProductTable({
  products,
  compact = false,
  sort,
  direction,
  onSort,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const columns: DataTableColumn<Product>[] = [
    {
      key: "name",
      header: "Product",
      sortable: Boolean(onSort),
      render: (product) => (
        <div className="product-cell">
          <span>{product.name.charAt(0)}</span>
          <div>
            <strong>{product.name}</strong>
            <small>{product.description}</small>
          </div>
        </div>
      ),
    },
    {
      key: "sku",
      header: "SKU",
      sortable: Boolean(onSort),
      className: "sku",
      render: (product) => product.sku,
    },
    {
      key: "category",
      header: "Category",
      sortable: Boolean(onSort),
      render: (product) => product.category,
    },
    {
      key: "sellingPrice",
      header: "Price",
      sortable: Boolean(onSort),
      className: "price",
      render: (product) => formatCurrency(product.sellingPrice),
    },
    {
      key: "stock",
      header: "Stock",
      sortable: Boolean(onSort),
      render: (product) => (
        <Badge
          tone={
            product.stock === 0
              ? "danger"
              : product.stock <= product.minStock
                ? "warning"
                : "neutral"
          }
        >
          {product.stock === 0 ? "Out of stock" : `${product.stock} units`}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: Boolean(onSort),
      render: (product) => (
        <Badge tone={product.status === "Active" ? "success" : "neutral"}>{product.status}</Badge>
      ),
    },
  ];

  if (!compact) {
    columns.push({
      key: "actions",
      header: "Actions",
      className: "actions-heading",
      render: (product) => (
        <div className="row-actions">
          <button aria-label={`Edit ${product.name}`} onClick={() => onEdit?.(product)}>
            <Pencil size={17} />
          </button>
          <button
            className="delete"
            aria-label={`Delete ${product.name}`}
            onClick={() => onDelete?.(product)}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ),
    });
  }

  return (
    <DataTable
      rows={products}
      columns={columns}
      rowKey={(product) => product.id}
      sortKey={sort}
      sortDirection={direction}
      onSort={onSort ? (key) => onSort(key as ProductSortKey) : undefined}
      caption={compact ? "Recent products" : "Products"}
    />
  );
}
