import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SearchField } from "./search-field";

describe("SearchField", () => {
  it("clears the current query", () => {
    const onChange = vi.fn();
    render(<SearchField value="SKU-123" onChange={onChange} />);
    screen.getByRole("button", { name: "Clear search" }).click();
    expect(onChange).toHaveBeenCalledWith("");
  });
});
