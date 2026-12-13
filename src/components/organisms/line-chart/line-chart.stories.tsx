import type { Meta, StoryObj } from "@storybook/react-vite";
import { LineChart } from "./line-chart";

const series = [{ key: "revenue", label: "Revenue", color: "var(--chart-sales-stroke)" }];

const meta = {
  title: "Organisms/LineChart",
  component: LineChart,
  args: {
    data: [
      { time: "14:00", revenue: 9200 },
      { time: "14:01", revenue: 9450 },
      { time: "14:02", revenue: 9600 },
    ],
    xKey: "time",
    series,
    xLabel: "Time",
    yLabel: "Revenue",
  },
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Empty: Story = { args: { data: [] } };
