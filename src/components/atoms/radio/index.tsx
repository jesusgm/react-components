import { forwardRef } from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { useRadioGroup } from "./context";
import "./styles.css";

export { RadioGroup } from "./radio-group";
export type { RadioGroupProps, RadioGroupOrientation } from "./radio-group";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> {
  /** Value submitted with the form and compared against the RadioGroup value */
  value: string;
  /** Text or content shown next to the radio; clicking it selects the radio */
  label?: ReactNode;
  /** Marks the value as invalid */
  invalid?: boolean;
  /** Class name applied to the root element (the native input receives the rest of the props) */
  className?: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, label, invalid = false, className, style, disabled, checked, name, onChange, ...rest },
  ref
) {
  const group = useRadioGroup();
  const isDisabled = disabled ?? group?.disabled ?? false;
  const isInvalid = invalid || (group?.invalid ?? false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    if (group && event.target.checked) group.onValueChange(value);
  };

  return (
    <label
      className={cx("ds-radio", isInvalid && "ds-radio--invalid", isDisabled && "ds-radio--disabled", className)}
      style={style}
    >
      <span className="ds-radio__control">
        <input
          ref={ref}
          type="radio"
          className="ds-radio__input"
          value={value}
          name={group ? group.name : name}
          checked={group ? group.value === value : checked}
          disabled={isDisabled}
          aria-invalid={isInvalid || undefined}
          onChange={handleChange}
          {...rest}
        />
        <span className="ds-radio__circle" aria-hidden="true" />
      </span>
      {label != null && <span className="ds-radio__label">{label}</span>}
    </label>
  );
});

export default Radio;
