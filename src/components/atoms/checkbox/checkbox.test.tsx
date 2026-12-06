import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Checkbox from "./index";

afterEach(cleanup);

describe("Checkbox", () => {
  it("renders a native checkbox labelled by `label` and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} label="Accept" name="terms" />);
    const input = screen.getByRole("checkbox", { name: "Accept" }) as HTMLInputElement;
    expect(ref.current).toBe(input);
    expect(input.type).toBe("checkbox");
    expect(input.name).toBe("terms");
  });

  it("toggles when clicking the label (uncontrolled)", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Accept" onChange={onChange} />);
    const input = screen.getByRole("checkbox") as HTMLInputElement;
    expect(input.checked).toBe(false);
    fireEvent.click(screen.getByText("Accept"));
    expect(input.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("respects the controlled `checked` prop", () => {
    const { rerender } = render(<Checkbox label="Accept" checked={false} onChange={() => {}} />);
    const input = screen.getByRole("checkbox") as HTMLInputElement;
    fireEvent.click(input);
    expect(input.checked).toBe(false);
    rerender(<Checkbox label="Accept" checked onChange={() => {}} />);
    expect(input.checked).toBe(true);
  });

  it("sets indeterminate and aria-checked=mixed", () => {
    const { rerender } = render(<Checkbox label="All" indeterminate />);
    const input = screen.getByRole("checkbox") as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute("aria-checked")).toBe("mixed");
    rerender(<Checkbox label="All" />);
    expect(input.indeterminate).toBe(false);
    expect(input.getAttribute("aria-checked")).toBeNull();
  });

  it("sets aria-invalid and disabled", () => {
    render(<Checkbox label="Accept" invalid disabled />);
    const input = screen.getByRole("checkbox") as HTMLInputElement;
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.disabled).toBe(true);
  });

  it("is focusable and toggles on activation", () => {
    render(<Checkbox aria-label="Accept" />);
    const input = screen.getByRole("checkbox", { name: "Accept" }) as HTMLInputElement;
    input.focus();
    expect(document.activeElement).toBe(input);
    fireEvent.click(input);
    expect(input.checked).toBe(true);
  });
});
