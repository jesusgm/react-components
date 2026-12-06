import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useClickOutside, useControllableState, useFocusTrap } from "./index";

afterEach(cleanup);

describe("useControllableState", () => {
  it("works uncontrolled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState<number | undefined>(undefined, 1, onChange));
    expect(result.current[0]).toBe(1);
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("works controlled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState<number>(5, 1, onChange));
    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(5);
    expect(onChange).toHaveBeenCalledWith(6);
  });
});

describe("useClickOutside", () => {
  it("calls the handler only for clicks outside", () => {
    const handler = vi.fn();
    const Test = () => {
      const ref = useRef<HTMLDivElement>(null);
      useClickOutside(ref, handler);
      return (
        <>
          <div ref={ref}>inside</div>
          <div>outside</div>
        </>
      );
    };
    render(<Test />);
    fireEvent.mouseDown(screen.getByText("inside"));
    expect(handler).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByText("outside"));
    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe("useFocusTrap", () => {
  it("focuses the first element and wraps Tab", () => {
    const Test = () => {
      const [open, setOpen] = useState(true);
      const ref = useRef<HTMLDivElement>(null);
      useFocusTrap(ref, open);
      return (
        <div ref={ref}>
          <button>first</button>
          <button onClick={() => setOpen(false)}>last</button>
        </div>
      );
    };
    render(<Test />);
    expect(document.activeElement).toBe(screen.getByText("first"));
    screen.getByText("last").focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("first"));
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText("last"));
  });
});
