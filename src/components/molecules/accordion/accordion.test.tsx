import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Accordion, { type AccordionItem } from "./index";

afterEach(cleanup);

const items: AccordionItem[] = [
  { id: "a", title: "First", content: "First content" },
  { id: "b", title: "Second", content: "Second content" },
  { id: "c", title: "Third", content: "Third content", disabled: true },
  { id: "d", title: "Fourth", content: "Fourth content" },
];

const header = (name: string) => screen.getByRole("button", { name });

describe("Accordion", () => {
  it("renders headings with buttons wired to regions", () => {
    render(<Accordion items={items} defaultValue={["a"]} />);
    expect(screen.getAllByRole("heading", { level: 3 }).length).toBe(4);
    const first = header("First");
    expect(first.getAttribute("aria-expanded")).toBe("true");
    const region = document.getElementById(first.getAttribute("aria-controls") as string) as HTMLElement;
    expect(region.getAttribute("role")).toBe("region");
    expect(region.getAttribute("aria-labelledby")).toBe(first.id);
    expect(region.hidden).toBe(false);
    const second = header("Second");
    expect(second.getAttribute("aria-expanded")).toBe("false");
    expect((document.getElementById(second.getAttribute("aria-controls") as string) as HTMLElement).hidden).toBe(true);
  });

  it("opens one at a time by default", () => {
    const onChange = vi.fn();
    render(<Accordion items={items} onChange={onChange} />);
    fireEvent.click(header("First"));
    expect(onChange).toHaveBeenLastCalledWith(["a"]);
    fireEvent.click(header("Second"));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
    expect(header("First").getAttribute("aria-expanded")).toBe("false");
    expect(header("Second").getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(header("Second"));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("allows several open with multiple", () => {
    render(<Accordion items={items} multiple />);
    fireEvent.click(header("First"));
    fireEvent.click(header("Second"));
    expect(header("First").getAttribute("aria-expanded")).toBe("true");
    expect(header("Second").getAttribute("aria-expanded")).toBe("true");
  });

  it("is controllable", () => {
    const onChange = vi.fn();
    render(<Accordion items={items} value={["b"]} onChange={onChange} />);
    fireEvent.click(header("First"));
    expect(onChange).toHaveBeenCalledWith(["a"]);
    expect(header("Second").getAttribute("aria-expanded")).toBe("true");
    expect(header("First").getAttribute("aria-expanded")).toBe("false");
  });

  it("moves focus with Arrow keys, Home and End, skipping disabled", () => {
    render(<Accordion items={items} />);
    header("First").focus();
    fireEvent.keyDown(header("First"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(header("Second"));
    fireEvent.keyDown(header("Second"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(header("Fourth"));
    fireEvent.keyDown(header("Fourth"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(header("First"));
    fireEvent.keyDown(header("First"), { key: "ArrowUp" });
    expect(document.activeElement).toBe(header("Fourth"));
    fireEvent.keyDown(header("Fourth"), { key: "Home" });
    expect(document.activeElement).toBe(header("First"));
    fireEvent.keyDown(header("First"), { key: "End" });
    expect(document.activeElement).toBe(header("Fourth"));
  });

  it("disables items and supports a custom heading level", () => {
    render(<Accordion items={items} headingLevel={2} />);
    expect((header("Third") as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBe(4);
  });
});
