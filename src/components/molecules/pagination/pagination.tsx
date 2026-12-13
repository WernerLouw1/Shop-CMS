import { pageNumbers } from "./pagination.utils";
import type { PaginationProps } from "./properties";
import { PaginationView } from "./pagination-view";

export function Pagination(props: PaginationProps) {
  return <PaginationView {...props} pageNumbers={pageNumbers(props.pages)} />;
}
