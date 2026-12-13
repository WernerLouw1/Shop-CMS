import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart } from "./bar-chart";

const series = [{ key: "quantity", label: "Quantity", color: "var(--chart-inventory-stroke)" }];

const meta = {
  title: "Organisms/BarChart",
  component: BarChart,
  args: {
    data: [
      { category: "Produce", quantity: 410 },
      { category: "Bakery", quantity: 80 },
      { category: "Dairy", quantity: 150 },
    ],
    xKey: "category",
    series,
    xLabel: "Category",
    yLabel: "Quantity",
  },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Empty: Story = { args: { data: [] } };
