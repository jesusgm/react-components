import type { LabelHTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Shows a required marker ("*"), hidden from assistive technology */
  required?: boolean;
  /** Renders the label with disabled styling */
  disabled?: boolean;
}

function Label({ required = false, disabled = false, className, children, ...rest }: LabelProps) {
  return (
    <label className={cx("ds-label", disabled && "ds-label--disabled", className)} {...rest}>
      {children}
      {required && (
        <span className="ds-label__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

export default Label;
