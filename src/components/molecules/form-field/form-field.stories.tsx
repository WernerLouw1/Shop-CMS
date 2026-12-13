import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Input } from "../../atoms/input";
import { FormField } from "./form-field";

const meta = {
  title: "Molecules/FormField",
  component: FormField,
  args: { label: "Product name", id: "name", children: <Input id="name" /> },
} satisfies Meta<typeof FormField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText(/Product name/)).toBeVisible();
  },
};
export const Error: Story = {
  args: { error: "Enter a product name.", children: <Input id="name" error /> },
};
export const WithHint: Story = { args: { hint: "Use the customer-facing product name." } };
