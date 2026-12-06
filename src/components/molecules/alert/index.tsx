import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Tone of the message. "warning" and "danger" use role="alert", the rest role="status". Default "info" */
  variant?: AlertVariant;
  /** Bold heading of the message */
  title?: ReactNode;
  /** Icon shown on the left. Default: a built-in icon per variant. Pass `null` to hide it */
  icon?: ReactNode;
  /** Renders a close button that calls this handler */
  onClose?: () => void;
  /** Accessible label of the close button. Default "Close" */
  closeLabel?: string;
  /** Slot for actions, e.g. a Button, shown under the message */
  action?: ReactNode;
}

const svgProps = {
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

const icons: Record<AlertVariant, ReactNode> = {
  info: (
    <svg {...svgProps}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 9v5M10 6.5v.01" />
    </svg>
  ),
  success: (
    <svg {...svgProps}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M6.5 10.25l2.25 2.25 4.75-4.75" />
    </svg>
  ),
  warning: (
    <svg {...svgProps}>
      <path d="M10 2.75l7.5 13.5h-15z" />
      <path d="M10 8v3.5M10 14v.01" />
    </svg>
  ),
  danger: (
    <svg {...svgProps}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" />
    </svg>
  ),
};

function Alert({
  variant = "info",
  title,
  icon,
  onClose,
  closeLabel = "Close",
  action,
  className,
  children,
  ...rest
}: AlertProps) {
  const role = variant === "danger" || variant === "warning" ? "alert" : "status";
  const shownIcon = icon === undefined ? icons[variant] : icon;

  return (
    <div role={role} className={cx("ds-alert", `ds-alert--${variant}`, className)} {...rest}>
      {shownIcon != null && shownIcon !== false && (
        <span className="ds-alert__icon" aria-hidden="true">
          {shownIcon}
        </span>
      )}
      <div className="ds-alert__body">
        {title != null && <div className="ds-alert__title">{title}</div>}
        {children != null && <div className="ds-alert__message">{children}</div>}
        {action != null && <div className="ds-alert__action">{action}</div>}
      </div>
      {onClose && (
        <button type="button" className="ds-alert__close" aria-label={closeLabel} onClick={onClose}>
          <svg {...svgProps} viewBox="0 0 16 16">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default Alert;
