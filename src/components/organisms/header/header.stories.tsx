import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Header } from "./header";

const meta = {
  title: "Organisms/Header",
  component: Header,
  parameters: { layout: "fullscreen" },
  args: {
    breadcrumbs: ["Product Portal", "Products"],
    user: { name: "Thandi Mokoena", role: "Product Manager", initials: "TM" },
    onMenu: fn(),
  },
} satisfies Meta<typeof Header>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeVisible();
  },
};
