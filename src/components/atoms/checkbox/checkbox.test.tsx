import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./checkbox";

describe("Checkbox", () => {
  it("exposes the label as the checkbox name", () => {
    render(<Checkbox label="Active product" description="Available for sale." />);
    expect(screen.getByRole("checkbox", { name: /Active product/ })).toBeInTheDocument();
    expect(screen.getByText("Available for sale.")).toBeInTheDocument();
  });
});
