export interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  from: number;
  to: number;
  onChange: (page: number) => void;
}

export interface PaginationViewProps extends PaginationProps {
  pageNumbers: number[];
}
