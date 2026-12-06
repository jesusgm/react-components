import { forwardRef } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type SelectSize = "sm" | "md" | "lg";

/** One entry of the `options` prop */
export interface SelectOption {
  /** Value submitted with the form */
  value: string;
  /** Visible text */
  label: string;
  /** Makes the option unselectable */
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /** Options to render. Alternatively pass `<option>` / `<optgroup>` children */
  options?: SelectOption[];
  /** Text of an empty, disabled and hidden first option shown while nothing is selected */
  placeholder?: string;
  /** Height and padding, from the control-size tokens */
  size?: SelectSize;
  /** Marks the value as invalid (sets `aria-invalid` and a danger border) */
  invalid?: boolean;
  /** Stretch to the container width */
  fullWidth?: boolean;
  /** Class name applied to the root wrapper element (the native select receives the rest of the props) */
  className?: string;
  /** `<option>` elements, used when `options` is not given */
  children?: ReactNode;
}

/** Styled native `<select>`: accessible and mobile friendly. */
const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    options,
    placeholder,
    size = "md",
    invalid = false,
    fullWidth = false,
    className,
    disabled,
    value,
    defaultValue,
    multiple,
    children,
    ...rest
  },
  ref
) {
  // Show the placeholder initially when the select is uncontrolled and has no default.
  const initial = value === undefined && defaultValue === undefined && placeholder != null && !multiple ? "" : defaultValue;

  return (
    <span
      className={cx(
        "ds-select",
        `ds-select--${size}`,
        invalid && "ds-select--invalid",
        disabled && "ds-select--disabled",
        fullWidth && "ds-select--full",
        multiple && "ds-select--multiple",
        className
      )}
    >
      <select
        ref={ref}
        className="ds-select__field"
        disabled={disabled}
        multiple={multiple}
        aria-invalid={invalid || undefined}
        {...(value !== undefined ? { value } : {})}
        {...(initial !== undefined ? { defaultValue: initial } : {})}
        {...rest}
      >
        {placeholder != null && !multiple && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options
          ? options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))
          : children}
      </select>
      {!multiple && (
        <svg className="ds-select__chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
});

export default Select;
