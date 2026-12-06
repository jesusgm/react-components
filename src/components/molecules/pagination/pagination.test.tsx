import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Pagination, { getPageItems } from "./index";

afterEach(cleanup);

describe("getPageItems", () => {
  it("returns every page when they fit", () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("adds an ellipsis at the end near the start", () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
    expect(getPageItems(3, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
  });

  it("adds an ellipsis at the start near the end", () => {
    expect(getPageItems(10, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
    expect(getPageItems(8, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
  });

  it("adds ellipses on both sides in the middle", () => {
    expect(getPageItems(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
  });

  it("respects siblingCount and boundaryCount", () => {
    expect(getPageItems(10, 20, 2, 2)).toEqual([1, 2, "ellipsis", 8, 9, 10, 11, 12, "ellipsis", 19, 20]);
    expect(getPageItems(10, 20, 0, 1)).toEqual([1, "ellipsis", 10, "ellipsis", 20]);
  });

  it("supports boundaryCount = 0", () => {
    expect(getPageItems(10, 20, 1, 0)).toEqual(["ellipsis", 9, 10, 11, "ellipsis"]);
  });

  it("clamps the page and handles empty or single page", () => {
    expect(getPageItems(1, 0)).toEqual([]);
    expect(getPageItems(1, 1)).toEqual([1]);
    expect(getPageItems(99, 3)).toEqual([1, 2, 3]);
  });
});

describe("Pagination", () => {
  it("renders a nav landmark with aria-current on the active page", () => {
    render(<Pagination pageCount={5} defaultPage={2} />);
    const nav = screen.getByRole("navigation");
    expect(nav.getAttribute("aria-label")).toBe("Pagination");
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe(null);
  });

  it("changes page uncontrolled via page, next and previous buttons", () => {
    const onChange = vi.fn();
    render(<Pagination pageCount={5} onChange={onChange} />);
    const prev = screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Page 5" }));
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
  });

  it("does not change in controlled mode without the parent updating", () => {
    const onChange = vi.fn();
    render(<Pagination pageCount={5} page={3} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 4" }));
    expect(onChange).toHaveBeenCalledWith(4);
    expect(screen.getByRole("button", { name: "Page 3" }).getAttribute("aria-current")).toBe("page");
  });

  it("does not call onChange when clicking the current page", () => {
    const onChange = vi.fn();
    render(<Pagination pageCount={5} page={3} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("renders ellipses for many pages", () => {
    const { container } = render(<Pagination pageCount={20} defaultPage={10} />);
    expect(container.querySelectorAll(".ds-pagination__ellipsis").length).toBe(2);
  });

  it("accepts custom labels", () => {
    render(
      <Pagination
        pageCount={3}
        labels={{ previous: "Prev", next: "Fwd", page: (n) => `Go to ${n}`, nav: "Pages" }}
      />
    );
    expect(screen.getByRole("navigation").getAttribute("aria-label")).toBe("Pages");
    expect(screen.getByRole("button", { name: "Prev" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Fwd" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Go to 2" })).toBeTruthy();
  });
});
