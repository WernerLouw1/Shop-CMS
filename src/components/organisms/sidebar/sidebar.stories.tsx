import type { Meta, StoryObj } from "@storybook/react-vite";
import { Boxes, LayoutDashboard } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Sidebar } from "./sidebar";

const onNavigate = fn();
const meta = {
  title: "Organisms/Sidebar",
  component: Sidebar,
  parameters: { layout: "fullscreen" },
  args: {
    brand: "RetailCore",
    productName: "Product Portal",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "products", label: "Products", icon: Boxes },
    ],
    activeItem: "dashboard",
    open: true,
    user: { name: "Thandi Mokoena", role: "Product Manager", initials: "TM" },
    onClose: fn(),
    onNavigate,
  },
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Products" }));
    await expect(onNavigate).toHaveBeenCalledWith("products");
  },
};
