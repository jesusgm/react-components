import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";
import type { Placement } from "../popover";
import { getElementRef, mergeRefs, useFloatingPosition } from "../popover/positioning";
import "./styles.css";

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "content"> {
  /** Single element that the tooltip describes. It receives a ref, event handlers and `aria-describedby`. */
  children: ReactElement;
  /** Tooltip text or content */
  content: ReactNode;
  /** Delay before showing on hover, in ms (focus shows it immediately) */
  delay?: number;
  /** Side of the child to render on, with optional `-start` / `-end` alignment. Flips if it overflows. */
  placement?: Placement;
  /** Distance from the child, in px */
  offset?: number;
  /** Controlled visibility */
  open?: boolean;
  /** Initial visibility (uncontrolled) */
  defaultOpen?: boolean;
  /** Called when the tooltip wants to show or hide */
  onOpenChange?: (open: boolean) => void;
}

type ChildProps = {
  onMouseEnter?: (event: ReactMouseEvent<HTMLElement>) => void;
  onMouseLeave?: (event: ReactMouseEvent<HTMLElement>) => void;
  onFocus?: (event: ReactFocusEvent<HTMLElement>) => void;
  onBlur?: (event: ReactFocusEvent<HTMLElement>) => void;
  "aria-describedby"?: string;
};

function Tooltip({
  children,
  content,
  delay = 300,
  placement = "top",
  offset = 6,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  style,
  id: idProp,
  ...rest
}: TooltipProps) {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const triggerRef = useRef<HTMLElement | null>(null);
  const [tooltip, setTooltip] = useState<HTMLDivElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const position = useFloatingPosition(triggerRef, tooltip, open, placement, offset);

  const clearTimer = () => {
    if (timer.current !== undefined) clearTimeout(timer.current);
    timer.current = undefined;
  };
  useEffect(() => clearTimer, []);

  const show = useCallback(
    (wait: number) => {
      clearTimer();
      if (wait <= 0) setOpen(true);
      else timer.current = setTimeout(() => setOpen(true), wait);
    },
    [setOpen]
  );
  const hide = useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // Handled here (capture phase) so an enclosing Modal/Drawer does not also close.
      event.preventDefault();
      hide();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, hide]);

  const originalRef = getElementRef(children);
  const ref = useMemo(() => mergeRefs<HTMLElement>(triggerRef, originalRef), [originalRef]);
  const childProps = children.props as ChildProps;
  const describedBy = cx(childProps["aria-describedby"], open && id) || undefined;

  const child = cloneElement(children as ReactElement<Record<string, unknown>>, {
    ref,
    "aria-describedby": describedBy,
    onMouseEnter: (event: ReactMouseEvent<HTMLElement>) => {
      childProps.onMouseEnter?.(event);
      show(delay);
    },
    onMouseLeave: (event: ReactMouseEvent<HTMLElement>) => {
      childProps.onMouseLeave?.(event);
      hide();
    },
    onFocus: (event: ReactFocusEvent<HTMLElement>) => {
      childProps.onFocus?.(event);
      show(0);
    },
    onBlur: (event: ReactFocusEvent<HTMLElement>) => {
      childProps.onBlur?.(event);
      hide();
    },
  });

  return (
    <>
      {child}
      {open && (
        <Portal>
          <div
            role="tooltip"
            {...rest}
            id={id}
            ref={setTooltip}
            className={cx("ds-tooltip", className)}
            data-placement={position?.placement ?? placement}
            style={{
              ...style,
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? undefined : "hidden",
            }}
          >
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}

export default Tooltip;
