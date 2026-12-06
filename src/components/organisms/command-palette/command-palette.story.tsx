import { useState } from "react";
import Button from "../../atoms/button";
import Kbd from "../../atoms/kbd";
import CommandPalette, { type CommandPaletteCommand } from "./index";

export default {
  title: "Organisms/Command Palette",
  component: CommandPalette,
};

const dot = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <circle cx="8" cy="8" r="3" fill="currentColor" />
  </svg>
);

const makeCommands = (log: (msg: string) => void): CommandPaletteCommand[] => [
  { id: "new", label: "New file", group: "File", icon: dot, shortcut: ["Ctrl", "N"], onSelect: () => log("New file") },
  { id: "open", label: "Open file…", group: "File", icon: dot, shortcut: ["Ctrl", "O"], onSelect: () => log("Open file") },
  { id: "save", label: "Save", group: "File", icon: dot, shortcut: ["Ctrl", "S"], onSelect: () => log("Save") },
  { id: "export", label: "Export as PDF", group: "File", icon: dot, disabled: true, onSelect: () => log("Export") },
  {
    id: "theme",
    label: "Toggle theme",
    group: "Preferences",
    keywords: ["dark mode", "light mode", "appearance"],
    icon: dot,
    onSelect: () => log("Toggle theme"),
  },
  {
    id: "settings",
    label: "Open settings",
    group: "Preferences",
    keywords: ["options", "preferences"],
    icon: dot,
    shortcut: ["Ctrl", ","],
    onSelect: () => log("Settings"),
  },
  { id: "bookings", label: "Go to bookings", group: "Navigation", icon: dot, onSelect: () => log("Bookings") },
  { id: "hotels", label: "Go to hotels", group: "Navigation", icon: dot, onSelect: () => log("Hotels") },
  { id: "help", label: "Help and documentation", keywords: ["support", "docs"], onSelect: () => log("Help") },
];

export const Playground = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", alignItems: "flex-start" }}>
      <Button variant="primary" onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <span>
        Or press <Kbd keys={["⌘", "K"]} /> / <Kbd keys={["Ctrl", "K"]} />
      </span>
      <span>Last command: {last ?? "none"}</span>
      <CommandPalette open={open} onOpenChange={setOpen} commands={makeCommands(setLast)} />
    </div>
  );
};

export const InitiallyOpen = () => <CommandPalette defaultOpen hotkey={null} commands={makeCommands(() => {})} />;

export const CustomTexts = () => (
  <CommandPalette
    defaultOpen
    hotkey={null}
    placeholder="Search actions…"
    emptyText="Nothing matches your search"
    aria-label="Actions"
    commands={makeCommands(() => {})}
  />
);
