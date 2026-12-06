import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DropdownMenu, { type DropdownMenuItem } from "./index";

afterEach(cleanup);

const setup = (extra: Partial<Parameters<typeof DropdownMenu>[0]> = {}) => {
  const onSelect = vi.fn();
  const items: DropdownMenuItem[] = [
    { type: "label", label: "File" },
    { id: "new", label: "New", onSelect: () => onSelect("new") },
    { id: "open", label: "Open", onSelect: () => onSelect("open") },
    { id: "export", label: "Export", disabled: true, onSelect: () => onSelect("export") },
    { type: "separator" },
    { id: "delete", label: "Delete", danger: true, onSelect: () => onSelect("delete") },
  ];
  render(<DropdownMenu trigger={<button>Actions</button>} items={items} {...extra} />);
  return { onSelect, trigger: screen.getByText("Actions") };
};

const focusedText = () => (document.activeElement as HTMLElement).textContent;

describe("DropdownMenu", () => {
  it("renders the menu button pattern", () => {
    const { trigger } = setup();
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(menu.id);
    expect(menu.getAttribute("aria-labelledby")).toBe(trigger.id);
    expect(screen.getAllByRole("menuitem").length).toBe(4);
    expect(screen.getByRole("separator")).toBeTruthy();
    const group = screen.getByRole("group", { name: "File" });
    expect(group).toBeTruthy();
    expect(screen.getByText("Export").closest("[role=menuitem]")?.getAttribute("aria-disabled")).toBe("true");
    expect(focusedText()).toBe("New");
  });

  it("navigates with arrows, Home and End, skipping disabled items", () => {
    const { trigger } = setup();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const menu = screen.getByRole("menu");
    expect(focusedText()).toBe("New");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(focusedText()).toBe("Open");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(focusedText()).toBe("Delete");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(focusedText()).toBe("New");
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(focusedText()).toBe("Delete");
    fireEvent.keyDown(menu, { key: "Home" });
    expect(focusedText()).toBe("New");
    fireEvent.keyDown(menu, { key: "End" });
    expect(focusedText()).toBe("Delete");
  });

  it("opens on ArrowUp focusing the last item", () => {
    const { trigger } = setup();
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(focusedText()).toBe("Delete");
  });

  it("supports typeahead by first letter", () => {
    const { trigger } = setup();
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "d" });
    expect(focusedText()).toBe("Delete");
    fireEvent.keyDown(menu, { key: "O" });
    expect(focusedText()).toBe("Open");
    fireEvent.keyDown(menu, { key: "e" }); // Export is disabled
    expect(focusedText()).toBe("Open");
  });

  it("selects with Enter and Space, closes and refocuses the trigger", () => {
    const { trigger, onSelect } = setup();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("open");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("menu"), { key: " " });
    expect(onSelect).toHaveBeenLastCalledWith("new");
  });

  it("selects on click but ignores disabled items", () => {
    const { trigger, onSelect } = setup();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Export"));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.click(screen.getByText("Delete"));
    expect(onSelect).toHaveBeenCalledWith("delete");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape (refocusing the trigger) and on Tab", () => {
    const { trigger } = setup();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Tab" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on click outside", () => {
    const { trigger } = setup();
    fireEvent.click(trigger);
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("supports controlled open state", () => {
    const onOpenChange = vi.fn();
    setup({ open: true, onOpenChange });
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("menu")).toBeTruthy();
  });
});
