import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DatePicker, { Calendar } from "./index";

afterEach(cleanup);

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);
const cell = (iso: string) => document.querySelector(`[data-date="${iso}"]`) as HTMLElement;
const focused = () => document.activeElement as HTMLElement;

describe("Calendar", () => {
  it("renders an APG grid with heading, weekdays and selection", () => {
    render(<Calendar defaultValue={d(2026, 3, 9)} />);
    const grid = screen.getByRole("grid");
    const heading = screen.getByText("March 2026");
    expect(grid.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(screen.getAllByRole("columnheader")[0].textContent).toBe("Mon");
    expect(cell("2026-03-09").getAttribute("aria-selected")).toBe("true");
    expect(cell("2026-03-09").getAttribute("role")).toBe("gridcell");
    expect(cell("2026-03-09").tabIndex).toBe(0);
    expect(cell("2026-03-10").tabIndex).toBe(-1);
    expect(cell("2026-03-10").getAttribute("aria-selected")).toBe("false");
  });

  it("respects weekStartsOn and locale", () => {
    render(<Calendar defaultValue={d(2026, 3, 9)} weekStartsOn={0} locale="es-ES" />);
    expect(screen.getAllByRole("columnheader")[0].textContent?.toLowerCase()).toContain("dom");
    expect(screen.getByText(/marzo/i)).toBeTruthy();
  });

  it("marks today with aria-current", () => {
    render(<Calendar />);
    const today = document.querySelector('[aria-current="date"]') as HTMLElement;
    expect(today).toBeTruthy();
    expect(today.tabIndex).toBe(0);
  });

  it("moves focus with arrows, PageUp/PageDown and Home/End", () => {
    render(<Calendar defaultValue={d(2026, 3, 9)} />);
    const grid = screen.getByRole("grid");
    act(() => cell("2026-03-09").focus());
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    expect(focused().dataset.date).toBe("2026-03-10");
    fireEvent.keyDown(grid, { key: "ArrowDown" });
    expect(focused().dataset.date).toBe("2026-03-17");
    fireEvent.keyDown(grid, { key: "ArrowUp" });
    fireEvent.keyDown(grid, { key: "ArrowLeft" });
    expect(focused().dataset.date).toBe("2026-03-09");
    fireEvent.keyDown(grid, { key: "Home" });
    expect(focused().dataset.date).toBe("2026-03-09"); // Monday
    fireEvent.keyDown(grid, { key: "End" });
    expect(focused().dataset.date).toBe("2026-03-15");
    fireEvent.keyDown(grid, { key: "PageDown" });
    expect(focused().dataset.date).toBe("2026-04-15");
    expect(screen.getByText("April 2026")).toBeTruthy();
    fireEvent.keyDown(grid, { key: "PageUp", shiftKey: true });
    expect(focused().dataset.date).toBe("2025-04-15");
  });

  it("selects with Enter / Space and click, skipping disabled dates", () => {
    const onChange = vi.fn();
    render(
      <Calendar
        defaultValue={d(2026, 3, 9)}
        onChange={onChange}
        isDateDisabled={(date) => date.getDate() === 10}
      />
    );
    const grid = screen.getByRole("grid");
    act(() => cell("2026-03-09").focus());
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    expect(focused().getAttribute("aria-disabled")).toBe("true");
    fireEvent.keyDown(grid, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    fireEvent.keyDown(grid, { key: " " });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].getDate()).toBe(11);
    expect(cell("2026-03-11").getAttribute("aria-selected")).toBe("true");
    fireEvent.click(cell("2026-03-20"));
    expect(onChange.mock.calls[1][0].getDate()).toBe(20);
  });

  it("navigates months with the buttons and honours min / max", () => {
    render(<Calendar defaultValue={d(2026, 3, 9)} min={d(2026, 3, 5)} max={d(2026, 4, 20)} />);
    const prev = screen.getByRole("button", { name: "Previous month" }) as HTMLButtonElement;
    const next = screen.getByRole("button", { name: "Next month" }) as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    expect(cell("2026-03-04").getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(next);
    expect(screen.getByText("April 2026")).toBeTruthy();
    expect(next.disabled).toBe(true);
    expect(cell("2026-04-21").getAttribute("aria-disabled")).toBe("true");
  });

  it("does not steal focus on mount unless autoFocus", () => {
    render(<Calendar defaultValue={d(2026, 3, 9)} />);
    expect(focused()).toBe(document.body);
  });
});

describe("DatePicker", () => {
  it("shows the formatted value and parses typed text on blur", () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="Date" defaultValue={d(2026, 3, 9)} onChange={onChange} />);
    const input = screen.getByLabelText("Date") as HTMLInputElement;
    expect(input.value).toBe("03/09/2026");
    fireEvent.change(input, { target: { value: "2026-12-31" } });
    fireEvent.blur(input);
    expect(onChange.mock.calls[0][0].getMonth()).toBe(11);
    expect(input.value).toBe("12/31/2026");
  });

  it("parses on Enter, reverts invalid text and clears empty text", () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="Date" defaultValue={d(2026, 3, 9)} onChange={onChange} />);
    const input = screen.getByLabelText("Date") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "4/1/2026" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange.mock.calls[0][0].getDate()).toBe(1);
    fireEvent.change(input, { target: { value: "garbage" } });
    fireEvent.blur(input);
    expect(input.value).toBe("04/01/2026");
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("supports custom format and parse", () => {
    render(
      <DatePicker
        aria-label="Date"
        defaultValue={d(2026, 3, 9)}
        format={(date) => `D${date.getDate()}`}
        parse={(text) => (text.startsWith("D") ? d(2026, 3, Number(text.slice(1))) : null)}
      />
    );
    const input = screen.getByLabelText("Date") as HTMLInputElement;
    expect(input.value).toBe("D9");
    fireEvent.change(input, { target: { value: "D12" } });
    fireEvent.blur(input);
    expect(input.value).toBe("D12");
  });

  it("opens a dialog, focuses the grid, picks a date and returns focus", () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="Date" defaultValue={d(2026, 3, 9)} onChange={onChange} />);
    const button = screen.getByRole("button", { name: "Choose date" });
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    const dialog = screen.getByRole("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(dialog.id);
    expect(focused().getAttribute("role")).toBe("gridcell");
    expect(focused().dataset.date).toBe("2026-03-09");
    fireEvent.keyDown(focused(), { key: "ArrowRight" });
    fireEvent.keyDown(focused(), { key: "Enter" });
    expect(onChange.mock.calls[0][0].getDate()).toBe(10);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(focused()).toBe(button);
    expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe("03/10/2026");
  });

  it("closes on Escape and returns focus to the button", () => {
    render(<DatePicker aria-label="Date" />);
    const button = screen.getByRole("button", { name: "Choose date" });
    fireEvent.click(button);
    fireEvent.keyDown(focused(), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(focused()).toBe(button);
  });

  it("closes on outside click", () => {
    render(<DatePicker aria-label="Date" />);
    fireEvent.click(screen.getByRole("button", { name: "Choose date" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("clears the value with the clear button", () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="Date" defaultValue={d(2026, 3, 9)} clearable onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect((screen.getByLabelText("Date") as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: "Clear date" })).toBeNull();
  });

  it("supports controlled value and forwards the ref", () => {
    const ref = { current: null as HTMLInputElement | null };
    const { rerender } = render(<DatePicker ref={ref} aria-label="Date" value={d(2026, 1, 1)} />);
    expect(ref.current?.value).toBe("01/01/2026");
    rerender(<DatePicker ref={ref} aria-label="Date" value={d(2026, 2, 2)} />);
    expect(ref.current?.value).toBe("02/02/2026");
  });

  it("rejects typed dates outside min / max", () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="Date" min={d(2026, 1, 1)} onChange={onChange} />);
    const input = screen.getByLabelText("Date") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "2025-12-31" } });
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("");
  });
});
