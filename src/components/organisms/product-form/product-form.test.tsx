import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProductForm } from "./product-form";

function labelled(name: string) {
  return screen.getByLabelText(new RegExp(name));
}

function fillValidProduct() {
  fireEvent.change(labelled("Product name"), { target: { value: "Desk lamp" } });
  fireEvent.change(labelled("SKU"), { target: { value: "HOME-LAMP-1" } });
  fireEvent.change(labelled("Category"), { target: { value: "Homeware" } });
  fireEvent.change(labelled("Description"), {
    target: { value: "A compact lamp for a desk." },
  });
  fireEvent.change(labelled("Cost price"), { target: { value: "80" } });
  fireEvent.change(labelled("Selling price"), { target: { value: "100" } });
  fireEvent.change(labelled("Stock quantity"), { target: { value: "4" } });
}

describe("ProductForm", () => {
  it("renders create mode with empty prices", () => {
    render(<ProductForm onSave={() => undefined} onCancel={() => undefined} />);
    expect(screen.getByRole("heading", { name: "Add new product" })).toBeInTheDocument();
    expect(labelled("Cost price")).toHaveValue(null);
    expect(labelled("Selling price")).toHaveValue(null);
    expect(screen.getByText("Margin: —")).toBeInTheDocument();
  });

  it("shows the selling-price error when the price is below cost", async () => {
    const onSave = vi.fn();
    render(<ProductForm onSave={onSave} onCancel={() => undefined} />);
    fillValidProduct();
    fireEvent.change(labelled("Selling price"), { target: { value: "40" } });
    fireEvent.click(screen.getByRole("button", { name: "Create product" }));

    expect(await screen.findByText("Selling price cannot be lower than cost price.")).toBeInTheDocument();
    expect(labelled("Selling price")).toHaveAttribute("aria-describedby", "sellingPrice-error");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("updates the margin from the cost and selling price", () => {
    render(<ProductForm onSave={() => undefined} onCancel={() => undefined} />);
    fireEvent.change(labelled("Cost price"), { target: { value: "80" } });
    fireEvent.change(labelled("Selling price"), { target: { value: "100" } });
    expect(screen.getByText("Margin: 20%")).toBeInTheDocument();

    fireEvent.change(labelled("Selling price"), { target: { value: "0" } });
    expect(screen.getByText("Margin: —")).toBeInTheDocument();
  });

  it("keeps the entered values when saving fails", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("unavailable"));
    render(<ProductForm onSave={onSave} onCancel={() => undefined} />);
    fillValidProduct();
    fireEvent.click(screen.getByRole("button", { name: "Create product" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The product could not be saved. Your entries are still in the form.",
    );
    expect(labelled("Product name")).toHaveValue("Desk lamp");
    expect(labelled("Cost price")).toHaveValue(80);
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("disables submit while the save is in progress", async () => {
    let release: () => void = () => undefined;
    const onSave = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    render(<ProductForm onSave={onSave} onCancel={() => undefined} />);
    fillValidProduct();
    fireEvent.click(screen.getByRole("button", { name: "Create product" }));

    const submit = await screen.findByRole("button", { name: /Create product/ });
    expect(submit).toBeDisabled();
    release();
    expect(await screen.findByText("Product saved. Your catalogue is being updated.")).toBeInTheDocument();
  });
});
