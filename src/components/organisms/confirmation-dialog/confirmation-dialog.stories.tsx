import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ConfirmationDialog } from "./confirmation-dialog";

const meta = {
  title: "Organisms/ConfirmationDialog",
  component: ConfirmationDialog,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    title: "Delete this product?",
    description: "This product will be permanently removed.",
    confirmLabel: "Delete product",
    destructive: true,
    onConfirm: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof ConfirmationDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Destructive: Story = {};
export const UnsavedChanges: Story = {
  args: {
    title: "Discard unsaved changes?",
    description: "Your changes will be lost.",
    confirmLabel: "Discard changes",
  },
};
export const Interaction: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Cancel" }));
    await expect(args.onCancel).toHaveBeenCalled();
  },
};
