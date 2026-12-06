import { forwardRef, useState } from "react";
import type { ChangeEvent, FocusEvent, InputHTMLAttributes, KeyboardEvent } from "react";
import Button from "../../atoms/button";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export type NumberStepperSize = "sm" | "md" | "lg";

export interface NumberStepperProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "size" | "type" | "min" | "max" | "step"
  > {
  /** Current number (controlled). `null` means empty */
  value?: number | null;
  /** Initial number (uncontrolled). `null` means empty */
  defaultValue?: number | null;
  /** Called with the new number, or `null` when the field is emptied */
  onChange?: (value: number | null) => void;
  /** Lowest allowed value */
  min?: number;
  /** Highest allowed value */
  max?: number;
  /** Amount added or removed by the buttons and arrow keys (Shift and PageUp/PageDown use ×10) */
  step?: number;
  /** Decimal places to round to and display. Default: the decimals of `step` */
  precision?: number;
  /** Height, from the control-size tokens */
  size?: NumberStepperSize;
  /** Marks the value as invalid (sets `aria-invalid` and a danger border) */
  invalid?: boolean;
  /** Accessible label of the decrement button. Default "Decrease" */
  decrementLabel?: string;
  /** Accessible label of the increment button. Default "Increase" */
  incrementLabel?: string;
  /** Class name applied to the root wrapper element (the native input receives the rest of the props) */
  className?: string;
}

const decimalsOf = (n: number) => {
  const text = String(n);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
};

/** Numeric input with decrement/increment buttons and spinbutton keyboard support. */
const NumberStepper = forwardRef<HTMLInputElement, NumberStepperProps>(function NumberStepper(
  {
    value,
    defaultValue = null,
    onChange,
    min,
    max,
    step = 1,
    precision,
    size = "md",
    invalid = false,
    disabled = false,
    readOnly = false,
    decrementLabel = "Decrease",
    incrementLabel = "Increase",
    className,
    style,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref
) {
  const [current, setCurrent] = useControllableState<number | null>(value, defaultValue, onChange);
  // Raw text while the user is typing; null shows the formatted value.
  const [draft, setDraft] = useState<string | null>(null);
  const digits = precision ?? decimalsOf(step);

  const round = (n: number) => Number(n.toFixed(digits));
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const format = (n: number | null) => (n == null ? "" : precision != null ? n.toFixed(precision) : String(n));
  const parse = (text: string) => {
    const normalized = text.trim().replace(",", ".");
    if (normalized === "") return null;
    const n = Number(normalized);
    return Number.isFinite(n) ? n : undefined;
  };

  const commit = (next: number | null) => {
    setDraft(null);
    setCurrent(next == null ? null : round(clamp(next)));
  };

  const stepBy = (delta: number) => {
    if (disabled || readOnly) return;
    const base = draft != null ? (parse(draft) ?? current) : current;
    if (base == null) {
      commit(delta > 0 ? (min ?? 0) : (max ?? min ?? 0));
      return;
    }
    commit(base + delta);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setDraft(text);
    const parsed = parse(text);
    if (parsed !== undefined) setCurrent(parsed);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (draft != null) {
      const parsed = parse(draft);
      commit(parsed === undefined ? current : parsed);
    } else if (current != null) {
      commit(current);
    }
    onBlur?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const big = step * 10;
    switch (event.key) {
      case "ArrowUp":
        stepBy(event.shiftKey ? big : step);
        break;
      case "ArrowDown":
        stepBy(-(event.shiftKey ? big : step));
        break;
      case "PageUp":
        stepBy(big);
        break;
      case "PageDown":
        stepBy(-big);
        break;
      case "Home":
        if (min == null) return;
        if (!disabled && !readOnly) commit(min);
        break;
      case "End":
        if (max == null) return;
        if (!disabled && !readOnly) commit(max);
        break;
      case "Enter":
        if (draft != null) commit(parse(draft) ?? current);
        return;
      default:
        return;
    }
    event.preventDefault();
  };

  const atMin = current != null && min != null && current <= min;
  const atMax = current != null && max != null && current >= max;

  return (
    <div
      className={cx(
        "ds-number-stepper",
        `ds-number-stepper--${size}`,
        invalid && "ds-number-stepper--invalid",
        disabled && "ds-number-stepper--disabled",
        className
      )}
      style={style}
    >
      <Button
        className="ds-number-stepper__button"
        size={size}
        variant="ghost"
        iconOnly
        tabIndex={-1}
        aria-label={decrementLabel}
        disabled={disabled || readOnly || atMin}
        onClick={() => stepBy(-step)}
      >
        <svg viewBox="0 0 16 16" fill="none" width="1em" height="1em" aria-hidden="true" focusable="false">
          <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </Button>
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        autoComplete="off"
        className="ds-number-stepper__field"
        value={draft ?? format(current)}
        aria-valuenow={current ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        readOnly={readOnly}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        {...rest}
      />
      <Button
        className="ds-number-stepper__button"
        size={size}
        variant="ghost"
        iconOnly
        tabIndex={-1}
        aria-label={incrementLabel}
        disabled={disabled || readOnly || atMax}
        onClick={() => stepBy(step)}
      >
        <svg viewBox="0 0 16 16" fill="none" width="1em" height="1em" aria-hidden="true" focusable="false">
          <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </Button>
    </div>
  );
});

export default NumberStepper;
