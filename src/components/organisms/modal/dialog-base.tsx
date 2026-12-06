import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useFocusTrap } from "../../hooks";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";

/** Props shared by Modal and Drawer. */
export interface DialogBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Whether the dialog is shown */
  open: boolean;
  /** Called when the dialog asks to close (close button, overlay click or Escape) */
  onClose: () => void;
  /** Heading, referenced by `aria-labelledby` */
  title?: ReactNode;
  /** Supporting text, referenced by `aria-describedby` */
  description?: ReactNode;
  /** Actions area at the bottom */
  footer?: ReactNode;
  /** Close when clicking the overlay */
  closeOnOverlayClick?: boolean;
  /** Close when pressing Escape */
  closeOnEsc?: boolean;
  /** Element to focus when the dialog opens (defaults to the first focusable element) */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Accessible label of the close button */
  closeLabel?: string;
}

interface InternalProps extends DialogBaseProps {
  /** Block name used for the BEM classes (`ds-<name>`) */
  name: string;
  /** Modifier classes for the panel */
  modifiers: string[];
}

let openCount = 0;
let savedOverflow = "";

/** Locks body scroll while at least one dialog is open, restoring the previous `overflow`. */
function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    if (openCount === 0) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openCount++;
    return () => {
      openCount--;
      if (openCount === 0) document.body.style.overflow = savedOverflow;
    };
  }, [active]);
}

/** Internal dialog shell shared by Modal and Drawer: portal, overlay, focus trap, scroll lock, Escape. */
export function DialogBase({
  name,
  modifiers,
  open,
  onClose,
  title,
  description,
  footer,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  initialFocusRef,
  closeLabel = "Close",
  className,
  children,
  ...rest
}: InternalProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const active = open && panel !== null;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useFocusTrap(panelRef, active);
  useScrollLock(open);

  useEffect(() => {
    if (active && initialFocusRef?.current) initialFocusRef.current.focus();
  }, [active, initialFocusRef]);

  useEffect(() => {
    if (!open || !closeOnEsc) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Ignore Escape already handled by a nested widget (e.g. a DropdownMenu inside the dialog).
      if (event.key === "Escape" && !event.defaultPrevented) onCloseRef.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeOnEsc]);

  const panelCallbackRef = useCallback((node: HTMLDivElement | null) => {
    panelRef.current = node;
    setPanel(node);
  }, []);

  const pointerDownOnOverlay = useRef(false);
  const onOverlayMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    pointerDownOnOverlay.current = event.target === event.currentTarget;
  };
  const onOverlayClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const startedOutside = pointerDownOnOverlay.current;
    pointerDownOnOverlay.current = false;
    if (closeOnOverlayClick && startedOutside && event.target === event.currentTarget) onClose();
  };

  if (!open) return null;

  return (
    <Portal>
      <div className={`ds-${name}__overlay`} aria-hidden="true" />
      <div className={`ds-${name}__positioner`} onMouseDown={onOverlayMouseDown} onClick={onOverlayClick}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={-1}
          {...rest}
          ref={panelCallbackRef}
          className={cx(`ds-${name}`, ...modifiers, className)}
        >
          <div className={`ds-${name}__header`}>
            <div className={`ds-${name}__heading`}>
              {title && (
                <h2 id={titleId} className={`ds-${name}__title`}>
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className={`ds-${name}__description`}>
                  {description}
                </p>
              )}
            </div>
            <button type="button" className={`ds-${name}__close`} aria-label={closeLabel} onClick={onClose}>
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className={`ds-${name}__body`}>{children}</div>
          {footer && <div className={`ds-${name}__footer`}>{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}
