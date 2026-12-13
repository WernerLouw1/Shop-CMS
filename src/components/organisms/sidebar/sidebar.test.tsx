import { render, screen } from "@testing-library/react";
import { LayoutDashboard } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Sidebar } from "./sidebar";

describe("Sidebar", () => {
  it("marks the active item", () => {
    render(
      <Sidebar
        brand="Brand"
        productName="Portal"
        items={[{ id: "home", label: "Home", icon: LayoutDashboard }]}
        activeItem="home"
        open
        user={{ name: "User", role: "Manager", initials: "UM" }}
        onClose={() => undefined}
        onNavigate={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });
});
