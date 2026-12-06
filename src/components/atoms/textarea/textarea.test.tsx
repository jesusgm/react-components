import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Textarea from "./index";

afterEach(cleanup);

describe("Textarea", () => {
  it("renders a textarea and forwards props and ref", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} aria-label="Comment" placeholder="Write" className="extra" />);
    const el = screen.getByRole("textbox", { name: "Comment" }) as HTMLTextAreaElement;
    expect(el.tagName).toBe("TEXTAREA");
    expect(ref.current).toBe(el);
    expect(el.placeholder).toBe("Write");
    expect(el.className).toContain("extra");
    expect(el.rows).toBe(3);
  });

  it("calls onChange and works uncontrolled", () => {
    const onChange = vi.fn();
    render(<Textarea aria-label="Comment" onChange={onChange} />);
    const el = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(el, { target: { value: "hello" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.value).toBe("hello");
  });

  it("sets aria-invalid when invalid", () => {
    render(<Textarea aria-label="Comment" invalid />);
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  });

  it("applies the resize modifier, forced to none with autoResize", () => {
    const { rerender } = render(<Textarea aria-label="Comment" resize="both" />);
    expect(screen.getByRole("textbox").className).toContain("ds-textarea--resize-both");
    rerender(<Textarea aria-label="Comment" resize="both" autoResize />);
    expect(screen.getByRole("textbox").className).toContain("ds-textarea--resize-none");
  });

  it("grows to the content height with autoResize", () => {
    render(<Textarea aria-label="Comment" autoResize />);
    const el = screen.getByRole("textbox") as HTMLTextAreaElement;
    Object.defineProperty(el, "scrollHeight", { configurable: true, value: 120 });
    fireEvent.change(el, { target: { value: "line\nline\nline\nline" } });
    expect(el.style.height).toBe("120px");
  });

  it("supports a callback ref", () => {
    const cb = vi.fn();
    render(<Textarea ref={cb} aria-label="Comment" />);
    expect(cb).toHaveBeenCalledWith(screen.getByRole("textbox"));
  });
});
