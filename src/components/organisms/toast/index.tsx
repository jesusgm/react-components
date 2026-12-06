import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";
import "./styles.css";

export type ToastVariant = "info" | "success" | "warning" | "danger";
export type ToastPlacement = "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top-center" | "bottom-center";

export interface ToastAction {
  /** Button text */
  label: string;
  /** Called when the action is clicked (the toast is then dismissed) */
  onClick: () => void;
}

export interface ToastOptions {
  /** Main text */
  title?: ReactNode;
  /** Secondary text */
  description?: ReactNode;
  /** Colour and semantics; `danger` is announced assertively (`role="alert"`) */
  variant?: ToastVariant;
  /** Time before auto-dismissing, in ms. `Infinity` keeps it until dismissed. Pauses on hover / focus. */
  duration?: number;
  /** Optional action button */
  action?: ToastAction;
}

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Main text */
  title?: ReactNode;
  /** Secondary text */
  description?: ReactNode;
  /** Colour and semantics; `danger` uses `role="alert"`, the rest `role="status"` */
  variant?: ToastVariant;
  /** Auto-dismiss after this many ms (calls `onDismiss`). `Infinity` disables it. Pauses on hover / focus. */
  duration?: number;
  /** Optional action button */
  action?: ToastAction;
  /** Called by the dismiss button, the action and the auto-dismiss timer */
  onDismiss?: () => void;
  /** Accessible label of the dismiss button */
  dismissLabel?: string;
}

/** A single notification. Used by `ToastProvider`, but can be rendered on its own. */
export function Toast({
  title,
  description,
  variant = "info",
  duration = Infinity,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: ToastProps) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    remaining.current = duration;
  }, [duration]);

  useEffect(() => {
    if (paused || !Number.isFinite(remaining.current)) return;
    const start = Date.now();
    const timer = setTimeout(() => onDismissRef.current?.(), Math.max(0, remaining.current));
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - start;
    };
  }, [paused, duration]);

  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      {...rest}
      className={cx("ds-toast", `ds-toast--${variant}`, className)}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        setPaused(true);
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        setPaused(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setPaused(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <div className="ds-toast__content">
        {title && <div className="ds-toast__title">{title}</div>}
        {description && <div className="ds-toast__description">{description}</div>}
      </div>
      {action && (
        <button
          type="button"
          className="ds-toast__action"
          onClick={() => {
            action.onClick();
            onDismiss?.();
          }}
        >
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button type="button" className="ds-toast__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

export interface ToastApi {
  /** Shows a toast and returns its id */
  toast: (options: ToastOptions) => string;
  /** Removes a toast by id */
  dismiss: (id: string) => void;
  /** Removes every toast */
  dismissAll: () => void;
}

export interface ToastProviderProps {
  /** App content */
  children?: ReactNode;
  /** Corner / edge of the viewport where toasts stack */
  placement?: ToastPlacement;
  /** Maximum number of visible toasts; extra ones wait in a queue */
  max?: number;
  /** Default auto-dismiss time in ms */
  duration?: number;
  /** Accessible name of the notifications region */
  label?: string;
  /** Accessible label of each dismiss button */
  dismissLabel?: string;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Access the toast API. Must be called inside a `ToastProvider`. */
export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside a <ToastProvider>");
  return context;
}

interface ToastEntry extends ToastOptions {
  id: string;
}

let nextId = 0;

/** Provides `useToast()` and renders the notifications region in a portal. */
function ToastProvider({
  children,
  placement = "bottom-right",
  max = 5,
  duration = 5000,
  label = "Notifications",
  dismissLabel = "Dismiss",
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);
  const dismissAll = useCallback(() => setToasts([]), []);
  const toast = useCallback((options: ToastOptions) => {
    const id = `ds-toast-${++nextId}`;
    setToasts((list) => [...list, { ...options, id }]);
    return id;
  }, []);

  const api = useMemo<ToastApi>(() => ({ toast, dismiss, dismissAll }), [toast, dismiss, dismissAll]);
  const visible = toasts.slice(0, Math.max(0, max));
  const ordered = placement.startsWith("bottom") ? visible : [...visible].reverse();

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Portal>
        <section aria-label={label} className={cx("ds-toast-region", `ds-toast-region--${placement}`)}>
          <ol aria-live="polite" className="ds-toast-region__list">
            {ordered.map(({ id, duration: itemDuration, ...options }) => (
              <li key={id} className="ds-toast-region__item">
                <Toast
                  {...options}
                  duration={itemDuration ?? duration}
                  dismissLabel={dismissLabel}
                  onDismiss={() => dismiss(id)}
                />
              </li>
            ))}
          </ol>
        </section>
      </Portal>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
