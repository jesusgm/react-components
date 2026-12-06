import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SearchInput from "./index";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const box = () => screen.getByRole("searchbox") as HTMLInputElement;

describe("SearchInput", () => {
  it("renders a search box without a clear button when empty", () => {
    render(<SearchInput aria-label="Search" />);
    expect(box().type).toBe("search");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("calls onChange with the text and shows the clear button", () => {
    const onChange = vi.fn();
    render(<SearchInput aria-label="Search" onChange={onChange} />);
    fireEvent.change(box(), { target: { value: "rome" } });
    expect(onChange).toHaveBeenCalledWith("rome");
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
  });

  it("clears with the button, calls onClear and focuses the input", () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(<SearchInput aria-label="Search" defaultValue="rome" onChange={onChange} onClear={onClear} clearLabel="Reset" />);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(box().value).toBe("");
    expect(onChange).toHaveBeenCalledWith("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(box());
  });

  it("clears on Escape", () => {
    render(<SearchInput aria-label="Search" defaultValue="rome" />);
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(box().value).toBe("");
  });

  it("calls onSearch on Enter", () => {
    const onSearch = vi.fn();
    render(<SearchInput aria-label="Search" defaultValue="paris" onSearch={onSearch} />);
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(onSearch).toHaveBeenCalledWith("paris");
  });

  it("works controlled", () => {
    const onChange = vi.fn();
    render(<SearchInput aria-label="Search" value="fixed" onChange={onChange} />);
    fireEvent.change(box(), { target: { value: "other" } });
    expect(onChange).toHaveBeenCalledWith("other");
    expect(box().value).toBe("fixed");
  });

  it("debounces onSearch after typing and does not fire on mount", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchInput aria-label="Search" defaultValue="x" debounce={300} onSearch={onSearch} />);
    act(() => vi.advanceTimersByTime(500));
    expect(onSearch).not.toHaveBeenCalled();
    fireEvent.change(box(), { target: { value: "ba" } });
    act(() => vi.advanceTimersByTime(200));
    fireEvent.change(box(), { target: { value: "bar" } });
    act(() => vi.advanceTimersByTime(200));
    expect(onSearch).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(100));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("bar");
  });

  it("does not search twice when Enter is pressed before the debounce", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchInput aria-label="Search" debounce={300} onSearch={onSearch} />);
    fireEvent.change(box(), { target: { value: "bar" } });
    fireEvent.keyDown(box(), { key: "Enter" });
    act(() => vi.advanceTimersByTime(500));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("shows a spinner while loading", () => {
    render(<SearchInput aria-label="Search" loading />);
    expect(screen.getByRole("status").textContent).toBe("Searching");
    expect(box().getAttribute("aria-busy")).toBe("true");
  });
});
