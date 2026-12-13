import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { initialProducts } from "../../../data";
import { ProductForm } from "./product-form";

const meta = {
  title: "Organisms/ProductForm",
  component: ProductForm,
  parameters: { layout: "fullscreen" },
  args: { onSave: fn(), onCancel: fn() },
} satisfies Meta<typeof ProductForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Create: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("form")).toBeVisible();
  },
};
export const Edit: Story = { args: { product: initialProducts[0] } };
