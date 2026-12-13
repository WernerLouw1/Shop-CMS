import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useNavigate } from "react-router";
import { useProducts } from "../../app/products-context";
import { Button } from "../../components/atoms/button";
import { Pagination } from "../../components/molecules/pagination";
import { SearchField } from "../../components/molecules/search-field";
import { ConfirmationDialog } from "../../components/organisms/confirmation-dialog";
import { categories } from "../../data";
import type { Product } from "../../types";
import { ProductTable, type ProductSortKey } from "./partials/product-table";

const pageSize = 6;

export function ProductsPage() {
  const { products, deleteProduct } = useProducts();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<ProductSortKey>("name");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [toDelete, setToDelete] = useState<Product>();

  const filteredProducts = useMemo(
    () =>
      products
        .filter((product) => {
          const query = search.toLowerCase();
          return (
            (!query ||
              product.name.toLowerCase().includes(query) ||
              product.sku.toLowerCase().includes(query)) &&
            (!category || product.category === category) &&
            (!status || product.status === status)
          );
        })
        .sort((first, second) => {
          const firstValue = first[sort];
          const secondValue = second[sort];
          const comparison =
            typeof firstValue === "number" && typeof secondValue === "number"
              ? firstValue - secondValue
              : String(firstValue).localeCompare(String(secondValue));
          return comparison * (direction === "asc" ? 1 : -1);
        }),
    [category, direction, products, search, sort, status],
  );

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, pageCount);
  const visibleProducts = filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize);

  const changeSort = (key: ProductSortKey) => {
    if (sort === key) {
      setDirection((value) => (value === "asc" ? "desc" : "asc"));
    } else {
      setSort(key);
      setDirection("asc");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("");
    setCurrentPage(1);
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your catalogue, pricing and inventory.</p>
        </div>
        <Button onClick={() => void navigate("/products/new")}>
          <Plus size={18} />
          Add product
        </Button>
      </div>
      <section className="table-card products-card">
        <div className="toolbar">
          <SearchField
            value={search}
            onChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
          />
          <div className="filters">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>
        {visibleProducts.length ? (
          <>
            <ProductTable
              products={visibleProducts}
              sort={sort}
              direction={direction}
              onSort={changeSort}
              onEdit={(product) => void navigate(`/products/${product.id}/edit`)}
              onDelete={setToDelete}
            />
            <Pagination
              page={safePage}
              pages={pageCount}
              total={filteredProducts.length}
              from={(safePage - 1) * pageSize + 1}
              to={Math.min(safePage * pageSize, filteredProducts.length)}
              onChange={setCurrentPage}
            />
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Search size={24} />
            </div>
            <h3>No products found</h3>
            <p>Try changing your search or filters to find what you’re looking for.</p>
            <Button variant="secondary" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </section>
      <ConfirmationDialog
        open={Boolean(toDelete)}
        title="Delete this product?"
        description={`${toDelete?.name ?? "This product"} will be permanently removed from your catalogue. This action cannot be undone.`}
        confirmLabel="Delete product"
        destructive
        onCancel={() => setToDelete(undefined)}
        onConfirm={() => {
          if (toDelete) deleteProduct(toDelete.id);
          setToDelete(undefined);
        }}
      />
    </div>
  );
}
