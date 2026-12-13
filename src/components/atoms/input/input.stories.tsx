import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Input } from "./input";

const meta = {
  title: "Atoms/Input",
  component: Input,
  args: { placeholder: "Product name", "aria-label": "Product name" },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Error: Story = { args: { error: true, defaultValue: "Invalid value" } };
export const Disabled: Story = { args: { disabled: true } };
export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox");
    await userEvent.type(input, "Headphones");
    await expect(input).toHaveValue("Headphones");
  },
};
