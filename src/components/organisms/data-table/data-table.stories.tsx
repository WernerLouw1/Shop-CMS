import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DataTable } from "./data-table";

const rows = [
  { id: 1, name: "Wireless Headphones", sku: "AUD-001" },
  { id: 2, name: "Canvas Tote", sku: "ACC-002" },
];
const columns = [
  {
    key: "name",
    header: "Product",
    sortable: true,
    render: (row: (typeof rows)[number]) => row.name,
  },
  { key: "sku", header: "SKU", sortable: true, render: (row: (typeof rows)[number]) => row.sku },
];
const meta = {
  title: "Organisms/DataTable",
  component: DataTable,
  args: {
    rows,
    columns,
    rowKey: (row: (typeof rows)[number]) => row.id,
    sortKey: "name",
    sortDirection: "asc",
    onSort: fn(),
    caption: "Product list",
  },
} satisfies Meta<typeof DataTable<(typeof rows)[number]>>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { rows: [], emptyState: <p>No records found.</p> } };
export const Interaction: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: /SKU/ }));
    await expect(args.onSort).toHaveBeenCalledWith("sku");
  },
};
