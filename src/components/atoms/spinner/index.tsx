import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Accessible text announced to screen readers (visually hidden) */
  label?: string;
  /** Diameter, from the icon-size tokens */
  size?: SpinnerSize;
}

/** Loading indicator. Inherits `currentColor`. */
function Spinner({ label = "Loading", size = "md", className, ...rest }: SpinnerProps) {
  return (
    <span role="status" className={cx("ds-spinner", `ds-spinner--${size}`, className)} {...rest}>
      <span className="ds-spinner__circle" aria-hidden="true" />
      <span className="ds-spinner__label">{label}</span>
    </span>
  );
}

export default Spinner;
