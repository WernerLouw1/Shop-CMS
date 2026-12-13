import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its label with the default tone", () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText("Active").closest(".badge")).toHaveClass("badge-neutral");
  });
});
