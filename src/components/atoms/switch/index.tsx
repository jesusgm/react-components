import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type SwitchSize = "sm" | "md";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "role"> {
  /** Text or content shown next to the toggle; clicking it toggles the switch */
  label?: ReactNode;
  /** Track and thumb size */
  size?: SwitchSize;
  /** Marks the value as invalid (sets `aria-invalid` and a danger outline) */
  invalid?: boolean;
  /** Class name applied to the root element (the native input receives the rest of the props) */
  className?: string;
}

const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, size = "md", invalid = false, className, style, disabled, ...rest },
  ref
) {
  return (
    <label
      className={cx("ds-switch", `ds-switch--${size}`, disabled && "ds-switch--disabled", invalid && "ds-switch--invalid", className)}
      style={style}
    >
      <span className="ds-switch__control">
        <input ref={ref} type="checkbox" role="switch" className="ds-switch__input" disabled={disabled}
          aria-invalid={invalid || undefined}
          {...rest}
        />
        <span className="ds-switch__track" aria-hidden="true">
          <span className="ds-switch__thumb" />
        </span>
      </span>
      {label != null && <span className="ds-switch__label">{label}</span>}
    </label>
  );
});

export default Switch;
