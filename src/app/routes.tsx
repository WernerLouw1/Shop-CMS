import { createBrowserRouter, redirect } from "react-router";
import { RootLayout } from "./root-layout";
import { DashboardPage } from "../pages/dashboard/dashboard-page";
import { PerformancePage } from "../pages/performance/performance-page";
import { NotFoundPage } from "../pages/not-found-page";
import { ProductCreatePage } from "../pages/products/product-create-page";
import { ProductEditPage } from "../pages/products/product-edit-page";
import { ProductsPage } from "../pages/products/products-page";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        loader: () => redirect("/dashboard"),
      },
      {
        path: "dashboard",
        Component: DashboardPage,
      },
      {
        path: "performance",
        Component: PerformancePage,
      },
      {
        path: "products",
        Component: ProductsPage,
      },
      {
        path: "products/new",
        Component: ProductCreatePage,
      },
      {
        path: "products/:productId/edit",
        Component: ProductEditPage,
      },
      {
        path: "*",
        Component: NotFoundPage,
      },
    ],
  },
]);
