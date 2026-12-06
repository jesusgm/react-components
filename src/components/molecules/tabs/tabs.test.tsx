import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Tabs, { type TabItem } from "./index";

afterEach(cleanup);

const items: TabItem[] = [
  { id: "a", label: "Alpha", content: "Alpha content" },
  { id: "b", label: "Beta", content: "Beta content", disabled: true },
  { id: "c", label: "Gamma", content: "Gamma content" },
  { id: "d", label: "Delta", content: "Delta content" },
];

const tab = (name: string) => screen.getByRole("tab", { name });

describe("Tabs", () => {
  it("renders the ARIA tabs structure", () => {
    render(<Tabs items={items} aria-label="Sections" />);
    const list = screen.getByRole("tablist");
    expect(list.getAttribute("aria-label")).toBe("Sections");
    expect(list.getAttribute("aria-orientation")).toBe("horizontal");
    expect(screen.getAllByRole("tab").length).toBe(4);
    const alpha = tab("Alpha");
    expect(alpha.getAttribute("aria-selected")).toBe("true");
    expect(alpha.getAttribute("tabindex")).toBe("0");
    expect(tab("Gamma").getAttribute("tabindex")).toBe("-1");
    const panel = screen.getByRole("tabpanel");
    expect(panel.id).toBe(alpha.getAttribute("aria-controls"));
    expect(panel.getAttribute("aria-labelledby")).toBe(alpha.id);
    expect(panel.textContent).toBe("Alpha content");
  });

  it("selects a tab on click", () => {
    const onChange = vi.fn();
    render(<Tabs items={items} onChange={onChange} />);
    fireEvent.click(tab("Gamma"));
    expect(onChange).toHaveBeenCalledWith("c");
    expect(tab("Gamma").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Gamma content");
  });

  it("moves and selects with arrow keys, skipping disabled tabs (automatic)", () => {
    render(<Tabs items={items} />);
    tab("Alpha").focus();
    fireEvent.keyDown(tab("Alpha"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Gamma"));
    expect(tab("Gamma").getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(tab("Gamma"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tab("Alpha"));
    fireEvent.keyDown(tab("Alpha"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tab("Delta"));
    fireEvent.keyDown(tab("Delta"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Alpha"));
  });

  it("supports Home and End", () => {
    render(<Tabs items={items} />);
    fireEvent.keyDown(tab("Alpha"), { key: "End" });
    expect(document.activeElement).toBe(tab("Delta"));
    expect(tab("Delta").getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(tab("Delta"), { key: "Home" });
    expect(document.activeElement).toBe(tab("Alpha"));
  });

  it("only moves focus in manual activation", () => {
    const onChange = vi.fn();
    render(<Tabs items={items} activation="manual" onChange={onChange} />);
    fireEvent.keyDown(tab("Alpha"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Gamma"));
    expect(tab("Alpha").getAttribute("aria-selected")).toBe("true");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(tab("Gamma"));
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("uses Up/Down in vertical orientation", () => {
    render(<Tabs items={items} orientation="vertical" />);
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical");
    fireEvent.keyDown(tab("Alpha"), { key: "ArrowRight" });
    expect(tab("Alpha").getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(tab("Alpha"), { key: "ArrowDown" });
    expect(tab("Gamma").getAttribute("aria-selected")).toBe("true");
  });

  it("is controllable", () => {
    const onChange = vi.fn();
    render(<Tabs items={items} value="d" onChange={onChange} />);
    expect(tab("Delta").getAttribute("aria-selected")).toBe("true");
    fireEvent.click(tab("Alpha"));
    expect(onChange).toHaveBeenCalledWith("a");
    expect(tab("Delta").getAttribute("aria-selected")).toBe("true");
  });

  it("disables tabs", () => {
    render(<Tabs items={items} />);
    expect((tab("Beta") as HTMLButtonElement).disabled).toBe(true);
  });
});
