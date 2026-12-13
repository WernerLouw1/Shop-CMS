import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("disables the previous control on the first page and selects another page", () => {
    const onChange = vi.fn();
    render(<Pagination page={1} pages={3} total={24} from={1} to={10} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    screen.getByRole("button", { name: "Page 2" }).click();
    expect(onChange).toHaveBeenCalledWith(2);
  });
});
