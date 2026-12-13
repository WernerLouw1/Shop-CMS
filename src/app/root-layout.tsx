import { useState } from "react";
import { Activity, Boxes, LayoutDashboard } from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { Alert } from "../components/molecules/alert";
import { Header } from "../components/organisms/header";
import { Sidebar } from "../components/organisms/sidebar";
import { ProductsProvider, useProducts } from "./products-context";

const user = {
  name: "Thandi Mokoena",
  role: "Product Manager",
  initials: "TM",
};

const navigation = [
  { id: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "/performance", label: "Performance", icon: Activity },
  { id: "/products", label: "Products", icon: Boxes },
];

function activeNavigation(pathname: string) {
  if (pathname.startsWith("/products")) return "/products";
  if (pathname.startsWith("/performance")) return "/performance";
  return "/dashboard";
}

function getBreadcrumbs(pathname: string) {
  if (pathname === "/dashboard") return ["Product Portal", "Dashboard"];
  if (pathname === "/performance") return ["Product Portal", "Performance"];
  if (pathname === "/products") return ["Product Portal", "Products"];
  if (pathname === "/products/new") return ["Product Portal", "Products", "Add product"];
  if (pathname.endsWith("/edit")) return ["Product Portal", "Products", "Edit product"];
  return ["Product Portal", "Page not found"];
}

function ApplicationShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { notice, clearNotice } = useProducts();
  const location = useLocation();
  const navigate = useNavigate();
  const activeItem = activeNavigation(location.pathname);

  const handleNavigate = (path: string) => {
    setMobileOpen(false);
    void navigate(path);
  };

  return (
    <div className="app-shell">
      <Sidebar
        brand="RetailCore"
        productName="Product Portal"
        items={navigation}
        activeItem={activeItem}
        open={mobileOpen}
        user={user}
        onClose={() => setMobileOpen(false)}
        onNavigate={handleNavigate}
      />
      <div className="app-main">
        <Header
          breadcrumbs={getBreadcrumbs(location.pathname)}
          user={user}
          onMenu={() => setMobileOpen(true)}
        />
        <main>
          {notice && (
            <div className="toast">
              <Alert tone="success" onClose={clearNotice}>
                {notice}
              </Alert>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function RootLayout() {
  return (
    <ProductsProvider>
      <ApplicationShell />
    </ProductsProvider>
  );
}
