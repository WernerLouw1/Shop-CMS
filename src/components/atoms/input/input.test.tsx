import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "./input";

describe("Input", () => {
  it("marks the field invalid when it has an error", () => {
    render(<Input aria-label="Product name" error />);
    expect(screen.getByRole("textbox", { name: "Product name" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});
