import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useClickOutside, useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";
import type { Placement } from "../popover";
import { getElementRef, mergeRefs, useFloatingPosition } from "../popover/positioning";
import "./styles.css";

export interface DropdownMenuAction {
  /** Unique id of the item */
  id: string;
  /** Visible label (its text is used for typeahead) */
  label: ReactNode;
  /** Optional leading icon */
  icon?: ReactNode;
  /** Called when the item is chosen */
  onSelect?: () => void;
  /** Not selectable and skipped by keyboard navigation */
  disabled?: boolean;
  /** Destructive styling */
  danger?: boolean;
}

export interface DropdownMenuSeparator {
  type: "separator";
}

export interface DropdownMenuLabel {
  type: "label";
  /** Heading text for the items that follow (until the next separator or label) */
  label: ReactNode;
}

export type DropdownMenuItem = DropdownMenuAction | DropdownMenuSeparator | DropdownMenuLabel;

export interface DropdownMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Menu button. It receives a ref, `onClick`, `onKeyDown`, an id and the ARIA attributes. */
  trigger: ReactElement;
  /** Menu entries: actions, separators and group labels */
  items: DropdownMenuItem[];
  /** Side of the trigger to render on, with optional `-start` / `-end` alignment. Flips if it overflows. */
  placement?: Placement;
  /** Distance from the trigger, in px */
  offset?: number;
  /** Controlled open state */
  open?: boolean;
  /** Initial open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Called when the menu wants to open or close */
  onOpenChange?: (open: boolean) => void;
}

type TriggerProps = {
  id?: string;
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
  onKeyDown?: (event: ReactKeyboardEvent<HTMLElement>) => void;
};

const isAction = (item: DropdownMenuItem): item is DropdownMenuAction => !("type" in item);

type Segment =
  | { kind: "separator"; key: string }
  | { kind: "group"; key: string; label?: ReactNode; entries: Array<{ item: DropdownMenuAction; index: number }> };

/** Splits the flat item list into groups (started by labels, ended by separators). */
function buildSegments(items: DropdownMenuItem[]): Segment[] {
  const segments: Segment[] = [];
  let current: Extract<Segment, { kind: "group" }> | null = null;
  let actionIndex = 0;
  items.forEach((item, i) => {
    if (isAction(item)) {
      if (!current) {
        current = { kind: "group", key: `g${i}`, entries: [] };
        segments.push(current);
      }
      current.entries.push({ item, index: actionIndex++ });
    } else if (item.type === "separator") {
      current = null;
      segments.push({ kind: "separator", key: `s${i}` });
    } else {
      current = { kind: "group", key: `g${i}`, label: item.label, entries: [] };
      segments.push(current);
    }
  });
  return segments;
}

function DropdownMenu({
  trigger,
  items,
  placement = "bottom-start",
  offset = 4,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  style,
  id: idProp,
  ...rest
}: DropdownMenuProps) {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const generatedId = useId();
  const menuId = idProp ?? `${generatedId}-menu`;
  const triggerProps = trigger.props as TriggerProps;
  const triggerId = triggerProps.id ?? `${generatedId}-trigger`;

  const triggerRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menu, setMenu] = useState<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const focusOnOpen = useRef<"first" | "last">("first");
  const position = useFloatingPosition(triggerRef, menu, open, placement, offset);

  const actions = useMemo(() => items.filter(isAction), [items]);
  const segments = useMemo(() => buildSegments(items), [items]);
  const enabledIndexes = useMemo(
    () => actions.map((a, i) => (a.disabled ? -1 : i)).filter((i) => i >= 0),
    [actions]
  );

  const focusItem = (index: number | undefined) => {
    if (index !== undefined) itemRefs.current[index]?.focus();
  };

  const close = useCallback(
    (returnFocus: boolean) => {
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [setOpen]
  );

  useClickOutside([triggerRef, menuRef], () => close(false), open);

  // Move focus to the first / last enabled item once the menu is mounted.
  useEffect(() => {
    if (!open || !menu) return;
    const target = focusOnOpen.current === "last" ? enabledIndexes[enabledIndexes.length - 1] : enabledIndexes[0];
    if (target === undefined) menu.focus();
    else focusItem(target);
    // Only when the menu opens (enabledIndexes is read at that moment).
  }, [open, menu]);

  const openMenu = (focus: "first" | "last") => {
    focusOnOpen.current = focus;
    setOpen(true);
  };

  const select = (item: DropdownMenuAction) => {
    if (item.disabled) return;
    item.onSelect?.();
    close(true);
  };

  const currentIndex = () => itemRefs.current.findIndex((el) => el && el === document.activeElement);

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const current = currentIndex();
    const pos = enabledIndexes.indexOf(current);
    const count = enabledIndexes.length;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusItem(enabledIndexes[pos < 0 ? 0 : (pos + 1) % count]);
        return;
      case "ArrowUp":
        event.preventDefault();
        focusItem(enabledIndexes[pos < 0 ? count - 1 : (pos - 1 + count) % count]);
        return;
      case "Home":
        event.preventDefault();
        focusItem(enabledIndexes[0]);
        return;
      case "End":
        event.preventDefault();
        focusItem(enabledIndexes[count - 1]);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        if (current >= 0) select(actions[current]);
        return;
      case "Escape":
        event.preventDefault();
        close(true);
        return;
      case "Tab":
        // Focus the trigger so the browser's default Tab moves on from there.
        close(true);
        return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const char = event.key.toLowerCase();
      for (let step = 1; step <= count; step++) {
        const candidate = enabledIndexes[(Math.max(pos, -1) + step + count) % count];
        const text = itemRefs.current[candidate]?.textContent?.trim().toLowerCase() ?? "";
        if (text.startsWith(char)) {
          focusItem(candidate);
          return;
        }
      }
    }
  };

  const originalRef = getElementRef(trigger);
  const triggerCallbackRef = useMemo(() => mergeRefs<HTMLElement>(triggerRef, originalRef), [originalRef]);

  const clonedTrigger = cloneElement(trigger as ReactElement<Record<string, unknown>>, {
    ref: triggerCallbackRef,
    id: triggerId,
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": open ? menuId : undefined,
    onClick: (event: ReactMouseEvent<HTMLElement>) => {
      triggerProps.onClick?.(event);
      if (event.defaultPrevented) return;
      if (open) close(false);
      else openMenu("first");
    },
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
      triggerProps.onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMenu("first");
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        openMenu("last");
      }
    },
  });

  const menuCallbackRef = useCallback((node: HTMLDivElement | null) => {
    menuRef.current = node;
    setMenu(node);
  }, []);

  const renderItem = ({ item, index }: { item: DropdownMenuAction; index: number }) => (
    <div
      key={item.id}
      ref={(node) => {
        itemRefs.current[index] = node;
      }}
      role="menuitem"
      tabIndex={-1}
      aria-disabled={item.disabled || undefined}
      className={cx(
        "ds-dropdown-menu__item",
        item.danger && "ds-dropdown-menu__item--danger",
        item.disabled && "ds-dropdown-menu__item--disabled"
      )}
      onClick={() => select(item)}
      onMouseMove={(event) => {
        if (!item.disabled && document.activeElement !== event.currentTarget) event.currentTarget.focus();
      }}
    >
      {item.icon && (
        <span className="ds-dropdown-menu__icon" aria-hidden="true">
          {item.icon}
        </span>
      )}
      <span className="ds-dropdown-menu__label">{item.label}</span>
    </div>
  );

  return (
    <>
      {clonedTrigger}
      {open && (
        <Portal>
          <div
            role="menu"
            aria-labelledby={triggerId}
            aria-orientation="vertical"
            tabIndex={-1}
            {...rest}
            id={menuId}
            ref={menuCallbackRef}
            className={cx("ds-dropdown-menu", className)}
            data-placement={position?.placement ?? placement}
            onKeyDown={onMenuKeyDown}
            style={{
              ...style,
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              // Not `visibility: hidden`: browsers refuse to focus hidden elements, and focus moves in
              // as soon as the panel mounts, before its first measurement.
              opacity: position ? undefined : 0,
              pointerEvents: position ? undefined : "none",
            }}
          >
            {segments.map((segment) => {
              if (segment.kind === "separator") {
                return <div key={segment.key} role="separator" className="ds-dropdown-menu__separator" />;
              }
              if (segment.label === undefined) {
                return <div key={segment.key} role="group">{segment.entries.map(renderItem)}</div>;
              }
              const labelId = `${menuId}-${segment.key}`;
              return (
                <div key={segment.key} role="group" aria-labelledby={labelId}>
                  <div id={labelId} role="presentation" className="ds-dropdown-menu__group-label">
                    {segment.label}
                  </div>
                  {segment.entries.map(renderItem)}
                </div>
              );
            })}
          </div>
        </Portal>
      )}
    </>
  );
}

export default DropdownMenu;
