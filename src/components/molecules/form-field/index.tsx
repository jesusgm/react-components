import { Children, cloneElement, isValidElement, useId } from "react";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import Label from "../../atoms/label";
import { cx } from "../../utils/cx";
import "./styles.css";

/** Props FormField wires into its control (also passed to a render-prop child) */
export interface FormFieldControlProps {
  /** Id of the control, referenced by the label's `htmlFor` */
  id: string;
  /** Ids of the helper text and error message, when present */
  "aria-describedby"?: string;
  /** `true` when there is an error */
  "aria-invalid"?: true;
  /** `true` when there is an error (understood by the library's form controls) */
  invalid?: boolean;
  /** Mirrors the field's `required` prop */
  required?: boolean;
  /** Mirrors the field's `disabled` prop */
  disabled?: boolean;
}

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Visible label of the control */
  label?: ReactNode;
  /** Id of the control. Generated when omitted (or taken from the child's own `id`) */
  htmlFor?: string;
  /** Marks the field as required (label marker + `required` on the control) */
  required?: boolean;
  /** Hint shown under the control, linked with `aria-describedby` */
  helperText?: ReactNode;
  /** Error message. When present the control is marked invalid and the message is announced politely */
  error?: ReactNode;
  /** Disables the control and dims the label */
  disabled?: boolean;
  /**
   * The control. A single element is cloned with `id`, `aria-describedby`, `aria-invalid`, `invalid`,
   * `required` and `disabled` (only the props it does not already set). Pass a function
   * `(fieldProps) => ReactNode` to wire a custom control yourself.
   */
  children?: ReactNode | ((fieldProps: FormFieldControlProps) => ReactNode);
}

type AnyProps = Record<string, unknown>;

function FormField({
  label,
  htmlFor,
  required = false,
  helperText,
  error,
  disabled = false,
  className,
  children,
  ...rest
}: FormFieldProps) {
  const autoId = useId();
  const single =
    typeof children !== "function" && Children.count(children) === 1 && isValidElement(children)
      ? (children as ReactElement<AnyProps>)
      : null;
  const childId = single && typeof single.props.id === "string" ? single.props.id : undefined;
  const id = htmlFor ?? childId ?? `ds-field-${autoId}`;
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;
  const hasError = error != null && error !== false && error !== "";
  const describedBy = [helperText != null ? helperId : null, hasError ? errorId : null].filter(Boolean).join(" ") || undefined;

  const fieldProps: FormFieldControlProps = {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": hasError ? true : undefined,
    invalid: hasError || undefined,
    required: required || undefined,
    disabled: disabled || undefined,
  };

  let control: ReactNode = children as ReactNode;
  if (typeof children === "function") {
    control = children(fieldProps);
  } else if (single) {
    const own = single.props;
    const isDomElement = typeof single.type === "string";
    const extra: AnyProps = {};
    if (own.id === undefined) extra.id = id;
    if (describedBy) {
      const existing = typeof own["aria-describedby"] === "string" ? own["aria-describedby"] : "";
      extra["aria-describedby"] = [existing, describedBy].filter(Boolean).join(" ");
    }
    if (hasError) {
      if (own["aria-invalid"] === undefined) extra["aria-invalid"] = true;
      if (!isDomElement && own.invalid === undefined) extra.invalid = true;
    }
    if (required && own.required === undefined) extra.required = true;
    if (disabled && own.disabled === undefined) extra.disabled = true;
    control = cloneElement(single, extra);
  }

  return (
    <div
      className={cx("ds-form-field", hasError && "ds-form-field--invalid", disabled && "ds-form-field--disabled", className)}
      {...rest}
    >
      {label != null && (
        <Label htmlFor={id} required={required} disabled={disabled} className="ds-form-field__label">
          {label}
        </Label>
      )}
      <div className="ds-form-field__control">{control}</div>
      {helperText != null && (
        <p id={helperId} className="ds-form-field__helper">
          {helperText}
        </p>
      )}
      <p id={errorId} className="ds-form-field__error" aria-live="polite">
        {hasError ? error : null}
      </p>
    </div>
  );
}

export default FormField;
