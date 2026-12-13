import { CircleAlert, ClipboardList, PackageCheck, PackagePlus, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "../../components/atoms/button";
import { StatCard } from "../../components/molecules/stat-card";
import { useProducts } from "../../app/products-context";
import { RetailMetricsPanel } from "../../features/dashboard/components/retail-metrics-panel";
import { ProductTable } from "../products/partials/product-table";

export function DashboardPage() {
  const { products } = useProducts();
  const navigate = useNavigate();
  const active = products.filter((product) => product.status === "Active").length;
  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock <= product.minStock,
  ).length;
  const outOfStock = products.filter((product) => product.stock === 0).length;
  const activePercentage = products.length ? Math.round((active / products.length) * 100) : 0;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here’s an overview of your product catalogue.</p>
        </div>
        <Button onClick={() => void navigate("/products/new")}>
          <Plus size={18} />
          Add product
        </Button>
      </div>
      <RetailMetricsPanel />
      <div className="stats-grid">
        <StatCard
          label="Total products"
          value={products.length}
          icon={<ClipboardList size={22} />}
          detail="All catalogue items"
        />
        <StatCard
          label="Active products"
          value={active}
          icon={<PackageCheck size={22} />}
          tone="success"
          detail={`${activePercentage}% of catalogue`}
        />
        <StatCard
          label="Low stock"
          value={lowStock}
          icon={<CircleAlert size={22} />}
          tone="warning"
          detail="Needs attention"
        />
        <StatCard
          label="Out of stock"
          value={outOfStock}
          icon={<PackagePlus size={22} />}
          tone="danger"
          detail="Restock required"
        />
      </div>
      <section className="table-card">
        <div className="card-header">
          <div>
            <h2>Recent products</h2>
            <p>Products added to the catalogue most recently.</p>
          </div>
          <Button variant="secondary" onClick={() => void navigate("/products")}>
            View all products
          </Button>
        </div>
        <ProductTable products={products.slice(0, 5)} compact />
      </section>
    </div>
  );
}
