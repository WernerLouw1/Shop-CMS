import { SortIndicator } from "./partials/sort-indicator";
import type { DataTableViewProps } from "./properties";

export function DataTableView<T>({
  rows,
  columns,
  rowKey,
  sortKey,
  sortDirection,
  onSort,
  emptyState,
  caption,
}: DataTableViewProps<T>) {
  if (!rows.length && emptyState) return <>{emptyState}</>;
  return (
    <div className="table-wrap">
      <table>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={column.className}
                aria-sort={
                  column.sortable
                    ? sortKey === column.key
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                    : undefined
                }
              >
                {column.sortable && onSort ? (
                  <button onClick={() => onSort(column.key)}>
                    {column.header}
                    <SortIndicator active={sortKey === column.key} direction={sortDirection} />
                  </button>
                ) : (
                  column.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
