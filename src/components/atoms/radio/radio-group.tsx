import { useId, useMemo } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import { RadioGroupContext } from "./context";

export type RadioGroupOrientation = "vertical" | "horizontal";

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** `name` shared by every Radio in the group (generated when omitted) */
  name?: string;
  /** Selected value (controlled) */
  value?: string;
  /** Initially selected value (uncontrolled) */
  defaultValue?: string;
  /** Called with the newly selected value */
  onChange?: (value: string) => void;
  /** Layout direction of the options */
  orientation?: RadioGroupOrientation;
  /** Group label, rendered as a visible legend and used as the accessible name. Pass `aria-label` instead for a hidden label */
  label?: ReactNode;
  /** Disables every Radio in the group */
  disabled?: boolean;
  /** Marks the group as invalid */
  invalid?: boolean;
  /** Marks the group as required */
  required?: boolean;
  /** `Radio` elements */
  children?: ReactNode;
}

export function RadioGroup({
  name,
  value,
  defaultValue,
  onChange,
  orientation = "vertical",
  label,
  disabled = false,
  invalid = false,
  required = false,
  className,
  children,
  ...rest
}: RadioGroupProps) {
  const autoId = useId();
  const groupName = name ?? `ds-radio-${autoId}`;
  const labelId = `${autoId}-label`;
  const [current, setCurrent] = useControllableState<string>(value, defaultValue ?? "", onChange);

  const ctx = useMemo(
    () => ({ name: groupName, value: current, disabled, invalid, onValueChange: setCurrent }),
    [groupName, current, disabled, invalid, setCurrent]
  );

  return (
    <div
      role="radiogroup"
      aria-labelledby={label != null ? labelId : undefined}
      aria-orientation={orientation}
      aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      className={cx("ds-radio-group", `ds-radio-group--${orientation}`, className)}
      {...rest}
    >
      {label != null && (
        <span id={labelId} className="ds-radio-group__label">
          {label}
        </span>
      )}
      <div className="ds-radio-group__options">
        <RadioGroupContext.Provider value={ctx}>{children}</RadioGroupContext.Provider>
      </div>
    </div>
  );
}
