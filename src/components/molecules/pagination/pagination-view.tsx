import { ChevronLeft, ChevronRight } from "lucide-react";
import { paginationMessages as messages } from "./messages";
import type { PaginationViewProps } from "./properties";

export function PaginationView({
  page,
  pages,
  total,
  from,
  to,
  onChange,
  pageNumbers,
}: PaginationViewProps) {
  return (
    <nav className="pagination" aria-label={messages.navigation}>
      <p>
        {messages.showing} <strong>{from}</strong> {messages.to} <strong>{to}</strong> {messages.of}{" "}
        <strong>{total}</strong> {messages.products}
      </p>
      <div>
        <button
          aria-label={messages.previous}
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        {pageNumbers.map((number) => (
          <button
            key={number}
            className={number === page ? "active" : ""}
            aria-label={messages.page(number)}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        ))}
        <button
          aria-label={messages.next}
          disabled={page === pages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </nav>
  );
}
