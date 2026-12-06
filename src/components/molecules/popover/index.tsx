import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { getFocusable, useClickOutside, useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";
import { getElementRef, mergeRefs, useFloatingPosition, type Placement } from "./positioning";
import "./styles.css";

export { computePosition } from "./positioning";
export type { Placement, PlacementSide, PlacementAlign, RectLike, ViewportSize, ComputedPosition } from "./positioning";

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Element that toggles the popover. It receives a ref, `onClick` and the ARIA attributes. */
  trigger: ReactElement;
  /** Popover content */
  children?: ReactNode;
  /** Controlled open state */
  open?: boolean;
  /** Initial open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Called when the popover wants to open or close */
  onOpenChange?: (open: boolean) => void;
  /** Side of the trigger to render on, with optional `-start` / `-end` alignment. Flips if it overflows. */
  placement?: Placement;
  /** Distance from the trigger, in px */
  offset?: number;
}

type TriggerProps = {
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
};

function Popover({
  trigger,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom",
  offset = 8,
  className,
  style,
  id: idProp,
  ...rest
}: PopoverProps) {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const position = useFloatingPosition(triggerRef, content, open, placement, offset);

  const close = useCallback(
    (returnFocus: boolean) => {
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [setOpen]
  );

  useClickOutside([triggerRef, contentRef], () => close(false), open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // Handled here (capture phase) so an enclosing Modal/Drawer does not also close.
      event.preventDefault();
      close(true);
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, close]);

  // Move focus into the (non-modal) dialog when it opens.
  useEffect(() => {
    if (!open || !content) return;
    const [first] = getFocusable(content);
    (first ?? content).focus();
  }, [open, content]);

  const contentCallbackRef = useCallback((node: HTMLDivElement | null) => {
    contentRef.current = node;
    setContent(node);
  }, []);

  const originalRef = getElementRef(trigger);
  const triggerCallbackRef = useMemo(() => mergeRefs<HTMLElement>(triggerRef, originalRef), [originalRef]);
  const triggerProps = trigger.props as TriggerProps;

  const clonedTrigger = cloneElement(trigger as ReactElement<Record<string, unknown>>, {
    ref: triggerCallbackRef,
    onClick: (event: ReactMouseEvent<HTMLElement>) => {
      triggerProps.onClick?.(event);
      if (!event.defaultPrevented) setOpen((prev) => !prev);
    },
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
  });

  return (
    <>
      {clonedTrigger}
      {open && (
        <Portal>
          <div
            role="dialog"
            tabIndex={-1}
            {...rest}
            id={id}
            ref={contentCallbackRef}
            className={cx("ds-popover", className)}
            data-placement={position?.placement ?? placement}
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
            {children}
          </div>
        </Portal>
      )}
    </>
  );
}

export default Popover;
