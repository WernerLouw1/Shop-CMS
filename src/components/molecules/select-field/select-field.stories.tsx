import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SelectField } from "./select-field";

const options = [
  { label: "Electronics", value: "electronics" },
  { label: "Homeware", value: "homeware" },
];
const meta = {
  title: "Molecules/SelectField",
  component: SelectField,
  args: { id: "category", label: "Category", placeholder: "Select category", options },
} satisfies Meta<typeof SelectField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Error: Story = { args: { error: "Select a category." } };
export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole("combobox");
    await userEvent.selectOptions(select, "electronics");
    await expect(select).toHaveValue("electronics");
  },
};
