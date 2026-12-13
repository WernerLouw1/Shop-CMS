import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Label } from "./label";

const meta = {
  title: "Atoms/Label",
  component: Label,
  args: { children: "Product name", htmlFor: "product", required: false },
} satisfies Meta<typeof Label>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Product name")).toBeVisible();
  },
};
export const Required: Story = { args: { required: true } };
