import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DataTable } from "./data-table";

describe("DataTable", () => {
  it("renders rows from column definitions", () => {
    render(
      <DataTable
        rows={[{ id: 1, name: "Headphones" }]}
        columns={[{ key: "name", header: "Name", render: (row) => row.name }]}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.getByText("Headphones")).toBeInTheDocument();
  });
});
