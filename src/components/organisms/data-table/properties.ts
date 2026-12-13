import type { ReactNode } from "react";

export type SortDirection = "asc" | "desc";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string | number;
  sortKey?: string;
  sortDirection?: SortDirection;
  onSort?: (key: string) => void;
  emptyState?: ReactNode;
  caption?: string;
}

export type DataTableViewProps<T> = DataTableProps<T>;

export interface SortIndicatorProps {
  active: boolean;
  direction?: SortDirection;
}
