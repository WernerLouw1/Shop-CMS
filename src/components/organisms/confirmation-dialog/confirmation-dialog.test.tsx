import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmationDialog } from "./confirmation-dialog";

describe("ConfirmationDialog", () => {
  it("invokes confirmation", () => {
    const confirm = vi.fn();
    render(
      <ConfirmationDialog
        open
        title="Delete?"
        description="Cannot be undone."
        confirmLabel="Delete"
        onConfirm={confirm}
        onCancel={() => undefined}
      />,
    );
    screen.getByRole("button", { name: "Delete" }).click();
    expect(confirm).toHaveBeenCalled();
  });
});
