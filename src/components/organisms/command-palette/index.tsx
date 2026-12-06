import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import Kbd from "../../atoms/kbd";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import { DialogBase } from "../modal/dialog-base";
import { scoreCommand } from "./score";
import "./styles.css";

export { scoreCommand } from "./score";
export type { ScorableCommand } from "./score";

export interface CommandPaletteCommand {
  /** Unique id */
  id: string;
  /** Text shown and matched against the query */
  label: string;
  /** Group heading the command is listed under */
  group?: string;
  /** Extra search terms (synonyms) */
  keywords?: string[];
  /** Keyboard shortcut shown with Kbd (display only), e.g. `["Ctrl", "S"]` */
  shortcut?: string[];
  /** Decorative icon */
  icon?: ReactNode;
  /** Runs the command; the palette closes first */
  onSelect: () => void;
  /** Shown but not selectable */
  disabled?: boolean;
}

export interface CommandPaletteProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Whether the palette is shown (controlled) */
  open?: boolean;
  /** Initial open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Called when the palette opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** Commands to search */
  commands: CommandPaletteCommand[];
  /** Placeholder of the search input */
  placeholder?: string;
  /** Message shown when nothing matches */
  emptyText?: ReactNode;
  /**
   * Global shortcut that toggles the palette. `"Meta"` also matches Ctrl, so the default works as
   * ⌘K on macOS and Ctrl+K elsewhere. Pass `null` to disable it.
   */
  hotkey?: string[] | null;
  /** Accessible name of the dialog */
  "aria-label"?: string;
  /** Accessible name of the search input */
  inputLabel?: string;
  /** Accessible label of the close button */
  closeLabel?: string;
}

const MODIFIERS = new Set(["meta", "cmd", "command", "ctrl", "control", "alt", "option", "shift"]);

/** Whether a keyboard event matches a hotkey such as `["Meta", "k"]`. */
function matchesHotkey(event: KeyboardEvent, hotkey: string[]): boolean {
  const keys = hotkey.map((k) => k.toLowerCase());
  const main = keys.find((k) => !MODIFIERS.has(k));
  if (!main || event.key.toLowerCase() !== main) return false;
  const wantsMeta = keys.some((k) => k === "meta" || k === "cmd" || k === "command");
  const wantsCtrl = keys.some((k) => k === "ctrl" || k === "control");
  const wantsAlt = keys.some((k) => k === "alt" || k === "option");
  const wantsShift = keys.includes("shift");
  const primary = wantsMeta ? event.metaKey || event.ctrlKey : wantsCtrl ? event.ctrlKey && !event.metaKey : !event.metaKey && !event.ctrlKey;
  return primary && event.altKey === wantsAlt && event.shiftKey === wantsShift;
}

interface Group {
  name: string | undefined;
  items: CommandPaletteCommand[];
}

/** Searchable list of commands in a modal dialog, toggled with a global hotkey (⌘K / Ctrl+K by default). */
function CommandPalette({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  commands,
  placeholder = "Type a command or search…",
  emptyText = "No results",
  hotkey = ["Meta", "k"],
  "aria-label": ariaLabel = "Command palette",
  inputLabel = "Search commands",
  closeLabel = "Close",
  className,
  ...rest
}: CommandPaletteProps) {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const id = useId();
  const listboxId = `${id}-listbox`;
  const optionId = (commandId: string) => `${id}-option-${commandId}`;

  const hotkeyRef = useRef(hotkey);
  hotkeyRef.current = hotkey;
  const hotkeyEnabled = hotkey !== null && hotkey.length > 0;
  useEffect(() => {
    if (!hotkeyEnabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (hotkeyRef.current && matchesHotkey(event, hotkeyRef.current)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hotkeyEnabled, setOpen]);

  // Start with an empty query every time the palette opens.
  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const groups = useMemo<Group[]>(() => {
    const ranked = commands
      .map((command, index) => ({ command, index, score: scoreCommand(query, command) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index);
    const map = new Map<string | undefined, Group>();
    for (const { command } of ranked) {
      let group = map.get(command.group);
      if (!group) {
        group = { name: command.group, items: [] };
        map.set(command.group, group);
      }
      group.items.push(command);
    }
    return Array.from(map.values());
  }, [commands, query]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const enabled = useMemo(() => flat.filter((c) => !c.disabled), [flat]);

  // Typing moves the active option back to the best match.
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useEffect(() => {
    setActiveId(enabledRef.current[0]?.id ?? null);
  }, [query]);

  // Keep the active option valid: default to the first enabled match.
  useEffect(() => {
    if (!enabled.some((c) => c.id === activeId)) setActiveId(enabled[0]?.id ?? null);
  }, [enabled, activeId]);

  useEffect(() => {
    if (!activeId || !open) return;
    document.getElementById(optionId(activeId))?.scrollIntoView?.({ block: "nearest" });
  }, [activeId, open]);

  const run = (command: CommandPaletteCommand) => {
    if (command.disabled) return;
    setOpen(false);
    command.onSelect();
  };

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const index = enabled.findIndex((c) => c.id === activeId);
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (enabled.length) setActiveId(enabled[(index + 1) % enabled.length].id);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (enabled.length) setActiveId(enabled[(index - 1 + enabled.length) % enabled.length].id);
        break;
      case "Home":
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          if (enabled.length) setActiveId(enabled[0].id);
        }
        break;
      case "End":
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          if (enabled.length) setActiveId(enabled[enabled.length - 1].id);
        }
        break;
      case "Enter": {
        event.preventDefault();
        const command = enabled[index];
        if (command) run(command);
        break;
      }
    }
  };

  const activeCommand = enabled.find((c) => c.id === activeId);

  return (
    <DialogBase
      name="command-palette"
      modifiers={[]}
      open={open}
      onClose={() => setOpen(false)}
      initialFocusRef={inputRef}
      closeLabel={closeLabel}
      aria-label={ariaLabel}
      className={className}
      {...rest}
    >
      <div className="ds-command-palette__search">
        <svg className="ds-command-palette__search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={inputLabel}
          aria-expanded="true"
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeCommand ? optionId(activeCommand.id) : undefined}
          autoComplete="off"
          spellCheck={false}
          className="ds-command-palette__input"
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onInputKeyDown}
        />
      </div>
      <div id={listboxId} role="listbox" aria-label={ariaLabel} className="ds-command-palette__list">
        {groups.map((group, groupIndex) => {
          const headingId = `${id}-group-${groupIndex}`;
          const options = group.items.map((command) => {
            const active = command.id === activeId;
            return (
              <div
                key={command.id}
                id={optionId(command.id)}
                data-command-id={command.id}
                role="option"
                aria-selected={active}
                aria-disabled={command.disabled || undefined}
                className={cx(
                  "ds-command-palette__option",
                  active && "ds-command-palette__option--active",
                  command.disabled && "ds-command-palette__option--disabled"
                )}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => {
                  if (!command.disabled && !active) setActiveId(command.id);
                }}
                onClick={() => run(command)}
              >
                {command.icon != null && (
                  <span className="ds-command-palette__icon" aria-hidden="true">
                    {command.icon}
                  </span>
                )}
                <span className="ds-command-palette__label">{command.label}</span>
                {command.shortcut && command.shortcut.length > 0 && (
                  <Kbd keys={command.shortcut} className="ds-command-palette__shortcut" />
                )}
              </div>
            );
          });
          if (!group.name) {
            return <Fragment key={`__ungrouped-${groupIndex}`}>{options}</Fragment>;
          }
          return (
            <div key={group.name} role="group" aria-labelledby={headingId} className="ds-command-palette__group">
              <div id={headingId} role="presentation" className="ds-command-palette__group-heading">
                {group.name}
              </div>
              {options}
            </div>
          );
        })}
      </div>
      <div role="status" className={cx(flat.length === 0 && "ds-command-palette__empty")}>
        {flat.length === 0 ? emptyText : null}
      </div>
    </DialogBase>
  );
}

export default CommandPalette;
