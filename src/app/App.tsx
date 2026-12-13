import { RouterProvider } from "react-router";
import { QueryProvider } from "../providers";
import { router } from "./routes";

export default function App() {
  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}
