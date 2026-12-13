import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConnectionStatus } from "./connection-status";
import type { ConnectionStatusProps } from "./properties";

const now = Date.now();

const ready: ConnectionStatusProps = {
  interval: 5000,
  isPaused: false,
  isFetching: false,
  isRetrying: false,
  hasError: false,
  isFetchPaused: false,
  hasData: true,
  lastUpdated: new Date(now).toISOString(),
  lastFetchedAt: now,
};

const meta = {
  title: "Molecules/ConnectionStatus",
  component: ConnectionStatus,
  args: ready,
} satisfies Meta<typeof ConnectionStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Connected: Story = {};

export const Loading: Story = {
  args: { isFetching: true, hasData: false, lastUpdated: null, lastFetchedAt: null },
};

export const Refreshing: Story = {
  args: { isFetching: true },
};

export const Retrying: Story = {
  args: { isFetching: true, isRetrying: true },
};

export const Disconnected: Story = {
  args: { hasError: true, hasData: false, lastUpdated: null, lastFetchedAt: null },
};

export const Retained: Story = {
  args: { hasError: true },
};

export const Paused: Story = {
  args: { isPaused: true },
};

export const Stale: Story = {
  args: { lastUpdated: new Date(now - 3 * 60 * 1000).toISOString() },
};

export const FetchPaused: Story = {
  args: { isFetchPaused: true },
};
