import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Badge } from "./badge";

const meta = {
  title: "Atoms/Badge",
  component: Badge,
  args: { children: "Active", tone: "success" },
  argTypes: { tone: { control: "select", options: ["neutral", "success", "warning", "danger"] } },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Active")).toBeVisible();
  },
};
export const Variants: Story = {
  render: () => (
    <div className="flex gap-3">
      <Badge>Neutral</Badge>
      <Badge tone="success">Active</Badge>
      <Badge tone="warning">Low stock</Badge>
      <Badge tone="danger">Out of stock</Badge>
    </div>
  ),
};
