import { DataTableView } from "./data-table-view";
import type { DataTableProps } from "./properties";

export function DataTable<T>(props: DataTableProps<T>) {
  return <DataTableView {...props} />;
}
