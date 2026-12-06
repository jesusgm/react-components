import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ToastProvider, { Toast, useToast, type ToastApi, type ToastProviderProps } from "./index";

let api: ToastApi;
const Capture = () => {
  api = useToast();
  return null;
};

const setup = (props: Partial<ToastProviderProps> = {}) => {
  render(
    <ToastProvider {...props}>
      <Capture />
    </ToastProvider>
  );
  // Portal mounts after the first effect.
  act(() => {});
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ToastProvider / useToast", () => {
  it("renders a labelled live region", () => {
    setup();
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(region.tagName).toBe("SECTION");
    expect(region.querySelector("ol")?.getAttribute("aria-live")).toBe("polite");
  });

  it("shows a toast and auto-dismisses after the default 5000ms", () => {
    setup();
    let id = "";
    act(() => {
      id = api.toast({ title: "Saved", description: "All good" });
    });
    expect(typeof id).toBe("string");
    expect(screen.getByRole("status").textContent).toContain("Saved");
    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.queryByRole("status")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("uses role=alert for danger and supports a custom duration", () => {
    setup();
    act(() => {
      api.toast({ title: "Failed", variant: "danger", duration: 1000 });
    });
    expect(screen.getByRole("alert")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps sticky toasts (Infinity) and pauses on hover", () => {
    setup();
    act(() => {
      api.toast({ title: "Sticky", duration: Infinity });
      api.toast({ title: "Hover", duration: 1000 });
    });
    const hover = screen.getByText("Hover").closest("[role=status]")!;
    act(() => {
      vi.advanceTimersByTime(600);
    });
    fireEvent.mouseEnter(hover);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByText("Hover")).toBeTruthy();
    fireEvent.mouseLeave(hover);
    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(screen.queryByText("Hover")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText("Hover")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(screen.queryByText("Sticky")).toBeTruthy();
  });

  it("dismisses via the Dismiss button, dismiss(id) and dismissAll()", () => {
    setup();
    let second = "";
    act(() => {
      api.toast({ title: "One", duration: Infinity });
      second = api.toast({ title: "Two", duration: Infinity });
      api.toast({ title: "Three", duration: Infinity });
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Dismiss" })[0]);
    expect(screen.queryByText("One")).toBeNull();
    act(() => api.dismiss(second));
    expect(screen.queryByText("Two")).toBeNull();
    act(() => api.dismissAll());
    expect(screen.queryAllByRole("status").length).toBe(0);
  });

  it("runs the action and dismisses the toast", () => {
    setup();
    const onClick = vi.fn();
    act(() => {
      api.toast({ title: "Archived", action: { label: "Undo", onClick } });
    });
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Archived")).toBeNull();
  });

  it("limits visible toasts to max and shows queued ones later", () => {
    setup({ max: 2 });
    act(() => {
      ["A", "B", "C"].forEach((title) => api.toast({ title, duration: Infinity }));
    });
    expect(screen.getAllByRole("status").length).toBe(2);
    expect(screen.queryByText("C")).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Dismiss" })[0]);
    expect(screen.getByText("C")).toBeTruthy();
  });

  it("throws when useToast is used outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Capture />)).toThrow();
    spy.mockRestore();
  });
});

describe("Toast", () => {
  it("renders standalone with overridable dismiss label", () => {
    const onDismiss = vi.fn();
    render(<Toast title="Hi" description="There" onDismiss={onDismiss} dismissLabel="Close" />);
    expect(screen.getByRole("status").textContent).toContain("There");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
