import { useNavigate } from "react-router";
import { useProducts } from "../../app/products-context";
import { ProductForm } from "../../components/organisms/product-form";

export function ProductCreatePage() {
  const { createProduct } = useProducts();
  const navigate = useNavigate();

  return (
    <ProductForm
      onSave={(values) => {
        createProduct(values);
        void navigate("/products");
      }}
      onCancel={() => void navigate("/products")}
    />
  );
}
