import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "./form-field";

describe("FormField", () => {
  it("shows the error and hides the hint", () => {
    render(
      <FormField id="name" label="Product name" error="Enter a product name." hint="Public name">
        <input id="name" />
      </FormField>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a product name.");
    expect(screen.queryByText("Public name")).not.toBeInTheDocument();
  });
});
