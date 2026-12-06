import { forwardRef, useCallback, useEffect, useRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Text or content shown next to the box; clicking it toggles the checkbox */
  label?: ReactNode;
  /** Shows the mixed state (sets the native `indeterminate` property and `aria-checked="mixed"`) */
  indeterminate?: boolean;
  /** Marks the value as invalid (sets `aria-invalid` and a danger border) */
  invalid?: boolean;
  /** Class name applied to the root element (the native input receives the rest of the props) */
  className?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, indeterminate = false, invalid = false, className, disabled, style, ...rest },
  forwardedRef
) {
  const innerRef = useRef<HTMLInputElement | null>(null);

  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );

  // Runs after every render so the DOM property stays in sync even after a user click clears it.
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  });

  return (
    <label
      className={cx(
        "ds-checkbox",
        invalid && "ds-checkbox--invalid",
        disabled && "ds-checkbox--disabled",
        indeterminate && "ds-checkbox--indeterminate",
        className
      )}
      style={style}
    >
      <span className="ds-checkbox__control">
        <input
          ref={setRef}
          type="checkbox"
          className="ds-checkbox__input"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-checked={indeterminate ? "mixed" : undefined}
          {...rest}
        />
        <span className="ds-checkbox__box" aria-hidden="true">
          <svg className="ds-checkbox__check" viewBox="0 0 16 16" fill="none">
            <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg className="ds-checkbox__dash" viewBox="0 0 16 16" fill="none">
            <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      </span>
      {label != null && <span className="ds-checkbox__label">{label}</span>}
    </label>
  );
});

export default Checkbox;
