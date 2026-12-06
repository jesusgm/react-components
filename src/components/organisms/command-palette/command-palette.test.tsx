import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CommandPalette, { scoreCommand, type CommandPaletteCommand } from "./index";

afterEach(cleanup);

const makeCommands = () => {
  const spies = { newFile: vi.fn(), open: vi.fn(), settings: vi.fn(), theme: vi.fn(), del: vi.fn() };
  const commands: CommandPaletteCommand[] = [
    { id: "new", label: "New file", group: "File", shortcut: ["Ctrl", "N"], onSelect: spies.newFile },
    { id: "open", label: "Open file", group: "File", onSelect: spies.open },
    { id: "delete", label: "Delete file", group: "File", disabled: true, onSelect: spies.del },
    { id: "settings", label: "Settings", group: "Preferences", keywords: ["options"], onSelect: spies.settings },
    { id: "theme", label: "Toggle theme", group: "Preferences", keywords: ["dark mode"], onSelect: spies.theme },
  ];
  return { commands, spies };
};

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const activeOption = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "");

describe("CommandPalette", () => {
  it("re-exports scoreCommand", () => {
    expect(scoreCommand("set", { label: "Settings" }) > 0).toBe(true);
  });

  it("renders a modal dialog with a combobox controlling a grouped listbox", () => {
    const { commands } = makeCommands();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.getAttribute("aria-label")).toBe("Command palette");
    const listbox = screen.getByRole("listbox");
    expect(input().getAttribute("aria-controls")).toBe(listbox.id);
    expect(input().getAttribute("placeholder")).toBe("Type a command or search…");
    expect(document.activeElement).toBe(input());
    const groups = screen.getAllByRole("group");
    expect(groups.length).toBe(2);
    expect(document.getElementById(groups[0].getAttribute("aria-labelledby")!)?.textContent).toBe("File");
    expect(screen.getAllByRole("option").length).toBe(5);
    expect(activeOption()?.textContent).toContain("New file");
    expect(activeOption()?.getAttribute("aria-selected")).toBe("true");
    // Shortcut rendered with Kbd
    expect(activeOption()?.querySelectorAll("kbd.ds-kbd").length).toBe(2);
  });

  it("filters and ranks as you type, matching keywords", () => {
    const { commands } = makeCommands();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} />);
    fireEvent.change(input(), { target: { value: "dark" } });
    const options = screen.getAllByRole("option");
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain("Toggle theme");
    fireEvent.change(input(), { target: { value: "file" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["New fileCtrl+N", "Open file", "Delete file"]);
  });

  it("shows the empty text when nothing matches", () => {
    const { commands } = makeCommands();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} emptyText="Nothing here" />);
    fireEvent.change(input(), { target: { value: "zzzz" } });
    expect(screen.queryAllByRole("option").length).toBe(0);
    expect(screen.getByRole("status").textContent).toBe("Nothing here");
    expect(input().getAttribute("aria-activedescendant")).toBe(null);
  });

  it("moves the active option with arrows, skipping disabled, and wraps", () => {
    const { commands } = makeCommands();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} />);
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(activeOption()?.textContent).toBe("Open file");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(activeOption()?.textContent).toBe("Settings");
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(activeOption()?.textContent).toBe("Toggle theme");
    expect(screen.getByText("Delete file").closest("[role=option]")?.getAttribute("aria-disabled")).toBe("true");
  });

  it("runs the command on Enter and closes", () => {
    const { commands, spies } = makeCommands();
    const onOpenChange = vi.fn();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} onOpenChange={onOpenChange} />);
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(spies.open).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("runs a command on click but ignores disabled ones", () => {
    const { commands, spies } = makeCommands();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} />);
    fireEvent.click(screen.getByText("Delete file"));
    expect(spies.del).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Settings"));
    expect(spies.settings).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes on Escape", () => {
    const { commands } = makeCommands();
    render(<CommandPalette defaultOpen commands={commands} hotkey={null} />);
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("toggles with the default hotkey (Meta+K and Ctrl+K)", () => {
    const { commands } = makeCommands();
    render(<CommandPalette commands={commands} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(document, { key: "k" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("supports a custom hotkey and disabling it", () => {
    const { commands } = makeCommands();
    const { unmount } = render(<CommandPalette commands={commands} hotkey={["Shift", "p"]} />);
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(document, { key: "P", shiftKey: true });
    expect(screen.getByRole("dialog")).toBeTruthy();
    unmount();
    render(<CommandPalette commands={commands} hotkey={null} />);
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("works controlled and resets the query when reopened", () => {
    const { commands } = makeCommands();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Launch</button>
          <CommandPalette open={open} onOpenChange={setOpen} commands={commands} hotkey={null} />
        </>
      );
    }
    render(<Demo />);
    fireEvent.click(screen.getByText("Launch"));
    fireEvent.change(input(), { target: { value: "set" } });
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByText("Launch"));
    expect(input().value).toBe("");
  });
});
