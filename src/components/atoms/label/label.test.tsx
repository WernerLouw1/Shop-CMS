import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Label } from "./label";

describe("Label", () => {
  it("shows a required mark only when the field is required", () => {
    const { rerender } = render(<Label>Product name</Label>);
    expect(screen.queryByText("*", { exact: false })).not.toBeInTheDocument();
    rerender(<Label required>Product name</Label>);
    expect(screen.getByText("Product name").closest("label")).toHaveTextContent("*");
  });
});
