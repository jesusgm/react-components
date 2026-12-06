import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Tooltip from "./index";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Tooltip", () => {
  it("shows on hover after the delay and hides on mouseleave", () => {
    vi.useFakeTimers();
    render(
      <Tooltip content="Save" delay={300}>
        <button>Target</button>
      </Tooltip>
    );
    const button = screen.getByText("Target");
    fireEvent.mouseEnter(button);
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toBe("Save");
    expect(button.getAttribute("aria-describedby")).toBe(tooltip.id);
    fireEvent.mouseLeave(button);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(button.getAttribute("aria-describedby")).toBeNull();
  });

  it("cancels a pending show when the pointer leaves early", () => {
    vi.useFakeTimers();
    render(
      <Tooltip content="Save">
        <button>Target</button>
      </Tooltip>
    );
    fireEvent.mouseEnter(screen.getByText("Target"));
    fireEvent.mouseLeave(screen.getByText("Target"));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows on focus immediately and hides on blur", () => {
    render(
      <Tooltip content="Save">
        <button>Target</button>
      </Tooltip>
    );
    fireEvent.focus(screen.getByText("Target"));
    expect(screen.getByRole("tooltip")).toBeTruthy();
    fireEvent.blur(screen.getByText("Target"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("hides on Escape", () => {
    render(
      <Tooltip content="Save">
        <button>Target</button>
      </Tooltip>
    );
    fireEvent.focus(screen.getByText("Target"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("keeps the child's handlers and existing aria-describedby", () => {
    const onFocus = vi.fn();
    render(
      <Tooltip content="Save">
        <button onFocus={onFocus} aria-describedby="hint">
          Target
        </button>
      </Tooltip>
    );
    const button = screen.getByText("Target");
    fireEvent.focus(button);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-describedby")).toBe(`hint ${screen.getByRole("tooltip").id}`);
  });
});
