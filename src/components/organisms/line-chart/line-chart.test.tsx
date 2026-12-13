import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LineChart } from "./line-chart";

const series = [{ key: "revenue", label: "Revenue", color: "var(--chart-sales-stroke)" }];

describe("LineChart", () => {
  it("shows the empty label when there are no points", () => {
    render(<LineChart data={[]} xKey="time" series={series} xLabel="Time" yLabel="Revenue" />);
    expect(screen.getByText("No data to chart.")).toBeInTheDocument();
  });

  it("renders a chart frame for a populated series", () => {
    render(
      <LineChart
        data={[{ time: "14:16", revenue: 9600 }]}
        xKey="time"
        series={series}
        xLabel="Time"
        yLabel="Revenue"
      />,
    );
    expect(screen.getByLabelText("Revenue by Time")).toBeInTheDocument();
  });
});
