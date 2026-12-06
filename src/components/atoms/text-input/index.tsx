import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type TextInputSize = "sm" | "md" | "lg";

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Height and padding, from the control-size tokens */
  size?: TextInputSize;
  /** Marks the value as invalid (sets `aria-invalid` and a danger border) */
  invalid?: boolean;
  /** Decorative content rendered before the input (e.g. an icon) */
  startIcon?: ReactNode;
  /** Decorative content rendered after the input (e.g. an icon) */
  endIcon?: ReactNode;
  /** Stretch to the container width */
  fullWidth?: boolean;
  /** Class name applied to the root wrapper element (the native input receives the rest of the props) */
  className?: string;
  /** Class name applied to the native `<input>` */
  inputClassName?: string;
}

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  {
    size = "md",
    invalid = false,
    startIcon,
    endIcon,
    fullWidth = false,
    className,
    inputClassName,
    type = "text",
    disabled,
    ...rest
  },
  ref
) {
  return (
    <span
      className={cx(
        "ds-text-input",
        `ds-text-input--${size}`,
        invalid && "ds-text-input--invalid",
        disabled && "ds-text-input--disabled",
        fullWidth && "ds-text-input--full",
        className
      )}
    >
      {startIcon != null && (
        <span className="ds-text-input__icon ds-text-input__icon--start" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <input
        ref={ref}
        type={type}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cx("ds-text-input__field", inputClassName)}
        {...rest}
      />
      {endIcon != null && (
        <span className="ds-text-input__icon ds-text-input__icon--end" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </span>
  );
});

export default TextInput;
