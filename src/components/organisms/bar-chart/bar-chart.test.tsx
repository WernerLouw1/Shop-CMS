import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BarChart } from "./bar-chart";

const series = [{ key: "quantity", label: "Quantity", color: "var(--chart-inventory-stroke)" }];

describe("BarChart", () => {
  it("shows the empty label when there are no categories", () => {
    render(<BarChart data={[]} xKey="category" series={series} xLabel="Category" yLabel="Quantity" />);
    expect(screen.getByText("No data to chart.")).toBeInTheDocument();
  });

  it("renders a chart frame for a populated series", () => {
    render(
      <BarChart
        data={[{ category: "Produce", quantity: 425 }]}
        xKey="category"
        series={series}
        xLabel="Category"
        yLabel="Quantity"
      />,
    );
    expect(screen.getByLabelText("Quantity by Category")).toBeInTheDocument();
  });
});
