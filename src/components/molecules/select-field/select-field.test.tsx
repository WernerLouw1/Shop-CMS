import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SelectField } from "./select-field";

describe("SelectField", () => {
  it("requires an id or name and renders the supplied options", () => {
    expect(() => render(<SelectField label="Category" options={[]} />)).toThrow(
      "SelectField requires an id or name",
    );
    render(
      <SelectField
        name="category"
        label="Category"
        options={[{ label: "Electronics", value: "electronics" }]}
      />,
    );
    expect(screen.getByRole("combobox")).toHaveAttribute("id", "category");
    expect(screen.getByRole("option", { name: "Electronics" })).toBeInTheDocument();
  });
});
