import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./alert";

describe("Alert", () => {
  it("announces errors and dismisses when requested", () => {
    const onClose = vi.fn();
    render(
      <Alert tone="error" onClose={onClose}>
        Could not save
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
    screen.getByRole("button", { name: "Dismiss notification" }).click();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
