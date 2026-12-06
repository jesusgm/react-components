import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import NumberStepper from "./index";

afterEach(cleanup);

const input = () => screen.getByRole("spinbutton") as HTMLInputElement;

describe("NumberStepper", () => {
  it("exposes spinbutton semantics", () => {
    render(<NumberStepper aria-label="Guests" defaultValue={2} min={1} max={8} />);
    expect(input().value).toBe("2");
    expect(input().getAttribute("aria-valuenow")).toBe("2");
    expect(input().getAttribute("aria-valuemin")).toBe("1");
    expect(input().getAttribute("aria-valuemax")).toBe("8");
    expect(input().getAttribute("inputmode")).toBe("decimal");
  });

  it("increments and decrements with the buttons and disables them at the limits", () => {
    const onChange = vi.fn();
    render(<NumberStepper aria-label="Guests" defaultValue={1} min={1} max={2} onChange={onChange} />);
    const dec = screen.getByRole("button", { name: "Decrease" }) as HTMLButtonElement;
    const inc = screen.getByRole("button", { name: "Increase" }) as HTMLButtonElement;
    expect(dec.disabled).toBe(true);
    fireEvent.click(inc);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(inc.disabled).toBe(true);
    fireEvent.click(dec);
    expect(input().value).toBe("1");
  });

  it("supports arrow keys, Shift, PageUp/PageDown and Home/End", () => {
    render(<NumberStepper aria-label="Qty" defaultValue={50} min={0} max={100} />);
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().value).toBe("51");
    fireEvent.keyDown(input(), { key: "ArrowDown", shiftKey: true });
    expect(input().value).toBe("41");
    fireEvent.keyDown(input(), { key: "PageUp" });
    expect(input().value).toBe("51");
    fireEvent.keyDown(input(), { key: "PageDown" });
    expect(input().value).toBe("41");
    fireEvent.keyDown(input(), { key: "End" });
    expect(input().value).toBe("100");
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().value).toBe("100");
    fireEvent.keyDown(input(), { key: "Home" });
    expect(input().value).toBe("0");
  });

  it("respects step and precision", () => {
    render(<NumberStepper aria-label="Price" defaultValue={1} step={0.1} precision={2} />);
    expect(input().value).toBe("1.00");
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().value).toBe("1.30");
  });

  it("emits typed numbers, null when emptied, and clamps on blur", () => {
    const onChange = vi.fn();
    render(<NumberStepper aria-label="Qty" defaultValue={5} min={0} max={10} onChange={onChange} />);
    fireEvent.change(input(), { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    fireEvent.change(input(), { target: { value: "42" } });
    expect(onChange).toHaveBeenLastCalledWith(42);
    fireEvent.blur(input());
    expect(onChange).toHaveBeenLastCalledWith(10);
    expect(input().value).toBe("10");
  });

  it("restores the last value when invalid text is blurred", () => {
    render(<NumberStepper aria-label="Qty" defaultValue={3} />);
    fireEvent.change(input(), { target: { value: "abc" } });
    expect(input().value).toBe("abc");
    fireEvent.blur(input());
    expect(input().value).toBe("3");
  });

  it("works controlled", () => {
    const onChange = vi.fn();
    render(<NumberStepper aria-label="Qty" value={4} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(onChange).toHaveBeenCalledWith(5);
    expect(input().value).toBe("4");
  });

  it("does nothing when disabled and uses custom labels", () => {
    const onChange = vi.fn();
    render(
      <NumberStepper aria-label="Qty" defaultValue={1} disabled onChange={onChange} decrementLabel="Less" incrementLabel="More" />
    );
    expect((screen.getByRole("button", { name: "More" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Less" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(onChange).not.toHaveBeenCalled();
  });
});
