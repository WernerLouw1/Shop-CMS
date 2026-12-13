import type { PaginationProps } from "./properties";
import { PaginationView } from "./pagination-view";

export function Pagination(props: PaginationProps) {
  const pageNumbers = Array.from({ length: props.pages }, (_, index) => index + 1);
  return <PaginationView {...props} pageNumbers={pageNumbers} />;
}
