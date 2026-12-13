import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatCard } from "./stat-card";

describe("StatCard", () => {
  it("renders the metric value", () => {
    render(<StatCard label="Active products" value={128} icon={<span>icon</span>} detail="92%" />);
    expect(screen.getByText("128")).toBeInTheDocument();
    expect(screen.getByText("Active products")).toBeInTheDocument();
  });
});
