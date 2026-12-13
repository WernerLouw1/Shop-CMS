import { useNavigate, useParams } from "react-router";
import { useProducts } from "../../app/products-context";
import { Button } from "../../components/atoms/button";
import { ProductForm } from "../../components/organisms/product-form";

export function ProductEditPage() {
  const { products, updateProduct } = useProducts();
  const navigate = useNavigate();
  const { productId } = useParams();
  const product = products.find((item) => item.id === Number(productId));

  if (!product) {
    return (
      <div className="page empty-state">
        <h1>Product not found</h1>
        <p>The product may have been removed or the address is incorrect.</p>
        <Button onClick={() => void navigate("/products")}>Back to products</Button>
      </div>
    );
  }

  return (
    <ProductForm
      product={product}
      onSave={(values) => {
        updateProduct(product.id, values);
        void navigate("/products");
      }}
      onCancel={() => void navigate("/products")}
    />
  );
}
