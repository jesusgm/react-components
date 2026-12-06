import { useRef } from "react";
import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export { ButtonGroup } from "./button-group";
export type { ButtonGroupProps, ButtonGroupOrientation } from "./button-group";

export type SegmentedControlSize = "sm" | "md" | "lg";

/** One segment of the control */
export interface SegmentedControlOption {
  /** Value reported by `onChange` */
  value: string;
  /** Visible content. For icon-only segments pass a visually hidden text or use `aria-label` on the group */
  label: ReactNode;
  /** Icon shown before the label */
  icon?: ReactNode;
  /** Makes the segment unselectable */
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** The segments */
  options: SegmentedControlOption[];
  /** Selected value (controlled) */
  value?: string;
  /** Initially selected value (uncontrolled) */
  defaultValue?: string;
  /** Called with the newly selected value */
  onChange?: (value: string) => void;
  /** Height, from the control-size tokens */
  size?: SegmentedControlSize;
  /** Stretch to the container width, sharing it equally between segments */
  fullWidth?: boolean;
  /** Disables every segment */
  disabled?: boolean;
  /** Marks the selection as invalid (sets `aria-invalid` on the group) */
  invalid?: boolean;
  /** Accessible name of the group (or use `aria-labelledby`) */
  "aria-label"?: string;
}

/** Single choice between a few options, as a radio group of buttons. */
function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  size = "md",
  fullWidth = false,
  disabled = false,
  invalid = false,
  className,
  onKeyDown,
  ...rest
}: SegmentedControlProps) {
  const [current, setCurrent] = useControllableState<string>(value, defaultValue ?? "", onChange);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabled = options.map((option, index) => (!disabled && !option.disabled ? index : -1)).filter((i) => i >= 0);
  const selectedIndex = options.findIndex((option) => option.value === current);
  const tabbable = selectedIndex >= 0 && enabled.includes(selectedIndex) ? selectedIndex : enabled[0];

  const select = (index: number) => {
    refs.current[index]?.focus();
    setCurrent(options[index].value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || enabled.length === 0) return;
    const focused = refs.current.findIndex((el) => el === document.activeElement);
    const position = enabled.indexOf(focused >= 0 ? focused : tabbable);
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = enabled[(position + 1) % enabled.length];
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = enabled[(position - 1 + enabled.length) % enabled.length];
        break;
      case "Home":
        next = enabled[0];
        break;
      case "End":
        next = enabled[enabled.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    select(next);
  };

  return (
    <div
      role="radiogroup"
      aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined}
      className={cx(
        "ds-segmented-control",
        `ds-segmented-control--${size}`,
        fullWidth && "ds-segmented-control--full",
        disabled && "ds-segmented-control--disabled",
        invalid && "ds-segmented-control--invalid",
        className
      )}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {options.map((option, index) => {
        const checked = option.value === current;
        const isDisabled = disabled || option.disabled;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={isDisabled}
            tabIndex={index === tabbable ? 0 : -1}
            className={cx("ds-segmented-control__item", checked && "ds-segmented-control__item--checked")}
            onClick={() => select(index)}
          >
            {option.icon != null && (
              <span className="ds-segmented-control__icon" aria-hidden="true">
                {option.icon}
              </span>
            )}
            <span className="ds-segmented-control__label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
