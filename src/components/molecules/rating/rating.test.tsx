import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Rating from "./index";

afterEach(cleanup);

const star = (name: string) => screen.getByRole("radio", { name });

describe("Rating", () => {
  it("renders a labelled radio group with one radio per star", () => {
    render(<Rating label="Hotel rating" defaultValue={3} />);
    expect(screen.getByRole("radiogroup", { name: "Hotel rating" })).toBeTruthy();
    expect(screen.getAllByRole("radio").length).toBe(5);
    expect(star("1 star")).toBeTruthy();
    expect(star("3 stars").getAttribute("aria-checked")).toBe("true");
    expect(star("3 stars").getAttribute("tabindex")).toBe("0");
    expect(star("1 star").getAttribute("tabindex")).toBe("-1");
  });

  it("selects on click and clears when the current value is clicked again", () => {
    const onChange = vi.fn();
    render(<Rating label="Rating" onChange={onChange} />);
    fireEvent.click(star("4 stars"));
    expect(onChange).toHaveBeenLastCalledWith(4);
    fireEvent.click(star("4 stars"));
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(star("1 star").getAttribute("tabindex")).toBe("0");
  });

  it("does not clear when clearable is false", () => {
    const onChange = vi.fn();
    render(<Rating label="Rating" defaultValue={2} clearable={false} onChange={onChange} />);
    fireEvent.click(star("2 stars"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("supports arrow keys, Home and End", () => {
    render(<Rating label="Rating" defaultValue={2} max={4} />);
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(star("3 stars").getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(star("3 stars"));
    fireEvent.keyDown(group, { key: "End" });
    expect(star("4 stars").getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(star("4 stars").getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(group, { key: "Home" });
    expect(star("1 star").getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(star("1 star").getAttribute("aria-checked")).toBe("true");
  });

  it("supports half values", () => {
    const onChange = vi.fn();
    render(<Rating label="Rating" allowHalf defaultValue={2} onChange={onChange} />);
    expect(screen.getAllByRole("radio").length).toBe(10);
    fireEvent.keyDown(screen.getByRole("radiogroup"), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(2.5);
    expect(star("2.5 stars").getAttribute("aria-checked")).toBe("true");
  });

  it("previews on hover", () => {
    const { container } = render(<Rating label="Rating" defaultValue={1} />);
    fireEvent.mouseEnter(star("3 stars"));
    const fills = Array.from(container.querySelectorAll(".ds-rating__star")).map((el) => el.getAttribute("data-fill"));
    expect(fills).toEqual(["full", "full", "full", "empty", "empty"]);
    fireEvent.mouseLeave(screen.getByRole("radiogroup"));
    const after = Array.from(container.querySelectorAll(".ds-rating__star")).map((el) => el.getAttribute("data-fill"));
    expect(after).toEqual(["full", "empty", "empty", "empty", "empty"]);
  });

  it("renders an image with a description when read-only", () => {
    render(<Rating readOnly value={3.5} />);
    expect(screen.getByRole("img", { name: "Rated 3.5 out of 5" })).toBeTruthy();
    expect(screen.queryAllByRole("radio").length).toBe(0);
  });

  it("stays keyboard reachable with an off-grid value", () => {
    render(<Rating label="Rating" defaultValue={3.5} />);
    expect(star("1 star").getAttribute("tabindex")).toBe("0");
  });

  it("works controlled and ignores input when disabled", () => {
    const onChange = vi.fn();
    const { rerender } = render(<Rating label="Rating" value={2} onChange={onChange} />);
    fireEvent.click(star("5 stars"));
    expect(onChange).toHaveBeenCalledWith(5);
    expect(star("2 stars").getAttribute("aria-checked")).toBe("true");
    onChange.mockClear();
    rerender(<Rating label="Rating" value={2} onChange={onChange} disabled />);
    fireEvent.click(star("5 stars"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
