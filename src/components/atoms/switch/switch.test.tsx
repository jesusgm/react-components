import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Switch from "./index";

afterEach(cleanup);

describe("Switch", () => {
  it("renders a native checkbox with role switch and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch ref={ref} label="Notifications" name="notify" />);
    const input = screen.getByRole("switch", { name: "Notifications" }) as HTMLInputElement;
    expect(ref.current).toBe(input);
    expect(input.type).toBe("checkbox");
    expect(input.name).toBe("notify");
  });

  it("toggles when clicking the label (uncontrolled)", () => {
    const onChange = vi.fn();
    render(<Switch label="Notifications" onChange={onChange} />);
    const input = screen.getByRole("switch") as HTMLInputElement;
    expect(input.checked).toBe(false);
    fireEvent.click(screen.getByText("Notifications"));
    expect(input.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("respects the controlled `checked` prop", () => {
    const { rerender } = render(<Switch aria-label="Dark mode" checked={false} onChange={() => {}} />);
    const input = screen.getByRole("switch", { name: "Dark mode" }) as HTMLInputElement;
    fireEvent.click(input);
    expect(input.checked).toBe(false);
    rerender(<Switch aria-label="Dark mode" checked onChange={() => {}} />);
    expect(input.checked).toBe(true);
  });

  it("supports disabled and size class on the root", () => {
    const { container } = render(<Switch label="Off" size="sm" disabled className="extra" />);
    expect((screen.getByRole("switch") as HTMLInputElement).disabled).toBe(true);
    const root = container.firstElementChild!;
    expect(root.className).toContain("ds-switch--sm");
    expect(root.className).toContain("extra");
  });
});

describe("Switch invalid", () => {
  it("sets aria-invalid without leaking an `invalid` DOM attribute", () => {
    render(<Switch label="Notifications" invalid />);
    const input = screen.getByRole("switch");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("invalid")).toBe(false);
  });
});
