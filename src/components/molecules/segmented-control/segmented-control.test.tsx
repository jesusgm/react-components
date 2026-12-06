import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Button from "../../atoms/button";
import SegmentedControl, { ButtonGroup } from "./index";

afterEach(cleanup);

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week", disabled: true },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

describe("SegmentedControl", () => {
  it("renders a labelled radio group", () => {
    render(<SegmentedControl aria-label="Range" options={options} defaultValue="month" />);
    expect(screen.getByRole("radiogroup", { name: "Range" })).toBeTruthy();
    const month = screen.getByRole("radio", { name: "Month" });
    expect(month.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Day" }).getAttribute("aria-checked")).toBe("false");
  });

  it("uses a roving tabindex (first enabled when nothing is selected)", () => {
    const { rerender } = render(<SegmentedControl aria-label="Range" options={options} />);
    expect(screen.getByRole("radio", { name: "Day" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("radio", { name: "Month" }).getAttribute("tabindex")).toBe("-1");
    rerender(<SegmentedControl aria-label="Range" options={options} value="year" />);
    expect(screen.getByRole("radio", { name: "Year" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("radio", { name: "Day" }).getAttribute("tabindex")).toBe("-1");
  });

  it("selects on click and calls onChange", () => {
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Range" options={options} onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Year" }));
    expect(onChange).toHaveBeenCalledWith("year");
    expect(screen.getByRole("radio", { name: "Year" }).getAttribute("aria-checked")).toBe("true");
  });

  it("moves focus and selection with arrow keys, skipping disabled and wrapping", () => {
    render(<SegmentedControl aria-label="Range" options={options} defaultValue="day" />);
    const day = screen.getByRole("radio", { name: "Day" });
    day.focus();
    fireEvent.keyDown(day, { key: "ArrowRight" });
    const month = screen.getByRole("radio", { name: "Month" });
    expect(document.activeElement).toBe(month);
    expect(month.getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(month, { key: "End" });
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Year" }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(day);
    fireEvent.keyDown(day, { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Year" }).getAttribute("aria-checked")).toBe("true");
  });

  it("works controlled", () => {
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Range" options={options} value="day" onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Month" }));
    expect(onChange).toHaveBeenCalledWith("month");
    expect(screen.getByRole("radio", { name: "Day" }).getAttribute("aria-checked")).toBe("true");
  });

  it("disables every segment", () => {
    render(<SegmentedControl aria-label="Range" options={options} disabled />);
    for (const radio of screen.getAllByRole("radio")) expect((radio as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("ButtonGroup", () => {
  it("renders a labelled group of buttons", () => {
    render(
      <ButtonGroup aria-label="Text style" orientation="vertical">
        <Button>Bold</Button>
        <Button>Italic</Button>
      </ButtonGroup>
    );
    const group = screen.getByRole("group", { name: "Text style" });
    expect(group.querySelectorAll("button").length).toBe(2);
    expect(group.className).toContain("ds-button-group--vertical");
    expect(group.className).toContain("ds-button-group--attached");
  });
});
