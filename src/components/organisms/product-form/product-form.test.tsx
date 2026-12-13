import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductForm } from "./product-form";

describe("ProductForm", () => {
  it("renders create mode", () => {
    render(<ProductForm onSave={() => undefined} onCancel={() => undefined} />);
    expect(screen.getByRole("heading", { name: "Add new product" })).toBeInTheDocument();
  });
});
