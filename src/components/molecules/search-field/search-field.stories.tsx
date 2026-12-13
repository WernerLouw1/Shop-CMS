import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { SearchField } from "./search-field";

const meta = {
  title: "Molecules/SearchField",
  component: SearchField,
  args: { value: "", onChange: () => undefined, placeholder: "Search by name or SKU…" },
} satisfies Meta<typeof SearchField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  render: function Story() {
    const [value, setValue] = useState("");
    return <SearchField value={value} onChange={setValue} />;
  },
};
export const Interaction: Story = {
  render: Default.render,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox");
    await userEvent.type(input, "SKU-123");
    await expect(input).toHaveValue("SKU-123");
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Clear search" }));
    await expect(input).toHaveValue("");
  },
};
