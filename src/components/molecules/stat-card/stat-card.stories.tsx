import type { Meta, StoryObj } from "@storybook/react-vite";
import { PackageCheck } from "lucide-react";
import { expect, within } from "storybook/test";
import { StatCard } from "./stat-card";

const meta = {
  title: "Molecules/StatCard",
  component: StatCard,
  args: {
    label: "Active products",
    value: 128,
    detail: "92% of catalogue",
    tone: "success",
    icon: <PackageCheck size={22} />,
  },
} satisfies Meta<typeof StatCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("128")).toBeVisible();
  },
};
export const Warning: Story = {
  args: { label: "Low stock", value: 8, detail: "Needs attention", tone: "warning" },
};
