import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Alert from "./index";

afterEach(cleanup);

describe("Alert", () => {
  it("uses role=status for info and success", () => {
    const { rerender } = render(<Alert>Message</Alert>);
    expect(screen.getByRole("status").textContent).toContain("Message");
    rerender(<Alert variant="success">Message</Alert>);
    expect(screen.getByRole("status").className).toContain("ds-alert--success");
  });

  it("uses role=alert for warning and danger", () => {
    const { rerender } = render(<Alert variant="warning">Careful</Alert>);
    expect(screen.getByRole("alert")).toBeTruthy();
    rerender(<Alert variant="danger">Broken</Alert>);
    expect(screen.getByRole("alert").className).toContain("ds-alert--danger");
  });

  it("renders title, default icon and action", () => {
    const { container } = render(
      <Alert title="Title" action={<button>Retry</button>}>
        Body
      </Alert>
    );
    expect(screen.getByText("Title")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
    const icon = container.querySelector(".ds-alert__icon") as HTMLElement;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg")).toBeTruthy();
  });

  it("accepts a custom icon or none", () => {
    const { container, rerender } = render(<Alert icon={<span data-testid="custom" />}>x</Alert>);
    expect(screen.getByTestId("custom")).toBeTruthy();
    rerender(<Alert icon={null}>x</Alert>);
    expect(container.querySelector(".ds-alert__icon")).toBe(null);
  });

  it("renders a close button only with onClose", () => {
    const onClose = vi.fn();
    const { rerender } = render(<Alert>x</Alert>);
    expect(screen.queryByRole("button")).toBe(null);
    rerender(<Alert onClose={onClose}>x</Alert>);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(<Alert onClose={onClose} closeLabel="Dismiss">x</Alert>);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeTruthy();
  });
});
