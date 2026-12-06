import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type EmptyStateSize = "sm" | "md";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Illustration or icon shown above the title (decorative) */
  icon?: ReactNode;
  /** Short heading, e.g. "No results" */
  title: ReactNode;
  /** Explanation or next step */
  description?: ReactNode;
  /** Call to action, e.g. a Button */
  action?: ReactNode;
  /** Spacing and type scale. Default "md" */
  size?: EmptyStateSize;
}

function EmptyState({ icon, title, description, action, size = "md", className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx("ds-empty-state", `ds-empty-state--${size}`, className)} {...rest}>
      {icon != null && (
        <div className="ds-empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <p className="ds-empty-state__title">{title}</p>
      {description != null && <p className="ds-empty-state__description">{description}</p>}
      {action != null && <div className="ds-empty-state__action">{action}</div>}
    </div>
  );
}

export default EmptyState;
