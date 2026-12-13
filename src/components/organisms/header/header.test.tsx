import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "./header";

describe("Header", () => {
  it("exposes the current breadcrumb", () => {
    render(
      <Header
        breadcrumbs={["Portal", "Products"]}
        user={{ name: "User", role: "Manager", initials: "UM" }}
        onMenu={() => undefined}
      />,
    );
    expect(screen.getByText("Products")).toHaveAttribute("aria-current", "page");
  });
});
