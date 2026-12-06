import type { HTMLAttributes, MouseEvent } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type BadgeVariant = "neutral" | "primary" | "success" | "warning" | "danger" | "info";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Color scheme */
  variant?: BadgeVariant;
  /** Height and font size */
  size?: BadgeSize;
  /** Show a small dot before the text */
  dot?: boolean;
  /** When provided, renders a remove button that calls this handler */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible label of the remove button */
  removeLabel?: string;
}

function Badge({
  variant = "neutral",
  size = "md",
  dot = false,
  onRemove,
  removeLabel = "Remove",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span className={cx("ds-badge", `ds-badge--${variant}`, `ds-badge--${size}`, className)} {...rest}>
      {dot && <span className="ds-badge__dot" aria-hidden="true" />}
      {children}
      {onRemove && (
        <button type="button" className="ds-badge__remove" aria-label={removeLabel} onClick={onRemove}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </span>
  );
}

export default Badge;
