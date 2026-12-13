import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PollingController } from "./polling-controller";

const meta = {
  title: "Molecules/PollingController",
  component: PollingController,
  args: {
    interval: 5000,
    isPaused: false,
    onIntervalChange: fn(),
    onPauseChange: fn(),
    onRefresh: fn(),
  },
} satisfies Meta<typeof PollingController>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {};

export const Paused: Story = {
  args: { isPaused: true },
};

export const Interaction: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox"), "60000");
    await expect(args.onIntervalChange).toHaveBeenCalledWith(60_000);
    await userEvent.click(canvas.getByRole("button", { name: "Pause" }));
    await expect(args.onPauseChange).toHaveBeenCalledWith(true);
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }));
    await expect(args.onRefresh).toHaveBeenCalled();
  },
};
