import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import type { ReactElement, ReactNode } from "react";
import Checkbox from "../../atoms/checkbox";
import Switch from "../../atoms/switch";
import FormField from "../../molecules/form-field";
import type { FormFieldProps } from "../../molecules/form-field";
import { useFormContext } from "./context";
import type { FieldRenderProps, FieldRules } from "./types";

export interface FieldProps extends Omit<FormFieldProps, "children" | "error" | "htmlFor"> {
  /** Key of the value in the form's `values` */
  name: string;
  /** Validation rules. `required` on the field implies `rules.required` */
  rules?: FieldRules;
  /** Id of the control. Generated when omitted (or taken from the child's `id`) */
  id?: string;
  /**
   * A single control element, wired automatically with `name`, `value` (or `checked` for checkboxes
   * and switches), `onChange`, `onBlur` and the FormField props; or a render prop `(field) => ReactNode`.
   */
  children: ReactElement | ((field: FieldRenderProps) => ReactNode);
}

type AnyProps = Record<string, unknown>;

/** Reads a value from a change event, or returns the argument as is (for controls that emit values). */
function extractValue(eventOrValue: unknown): unknown {
  if (eventOrValue && typeof eventOrValue === "object" && "target" in eventOrValue) {
    const target = (eventOrValue as { target: unknown }).target;
    if (target && typeof target === "object" && "value" in target) {
      const el = target as HTMLInputElement;
      if (el.type === "checkbox") return el.checked;
      if (el.type === "select-multiple") {
        return Array.from((target as HTMLSelectElement).selectedOptions, (option) => option.value);
      }
      return el.value;
    }
  }
  return eventOrValue;
}

const chain =
  (theirs: unknown, ours: (arg: unknown) => void) =>
  (arg: unknown) => {
    if (typeof theirs === "function") theirs(arg);
    ours(arg);
  };

/** A form control bound to a value of the enclosing `<Form>`, rendered inside a FormField. */
export function Field({ name, rules, required = false, id: idProp, children, ...formFieldProps }: FieldProps) {
  const form = useFormContext("Field");
  const autoId = useId();
  const element = isValidElement(children) ? (children as ReactElement<AnyProps>) : null;
  const childId = element && typeof element.props.id === "string" ? element.props.id : undefined;
  const id = idProp ?? childId ?? `ds-form-field-${autoId}`;

  const latest = useRef({ rules, required, id });
  latest.current = { rules, required, id };
  const { registerField } = form;

  useEffect(
    () =>
      registerField(name, {
        getRules: () => {
          const { rules: current, required: isRequired } = latest.current;
          return isRequired && !current?.required ? { ...current, required: true } : current;
        },
        getElement: () => document.getElementById(latest.current.id),
      }),
    [name, registerField]
  );

  const value = form.values[name];
  const touched = Boolean(form.touched[name]);
  const error = touched ? form.errors[name] : undefined;

  const setValue = (next: unknown) => form.setValue(name, next);
  const handleChange = (eventOrValue: unknown) => {
    if (form.validateOn === "change") form.setFieldTouched(name, true, false);
    setValue(extractValue(eventOrValue));
  };
  const handleBlur = () => form.setFieldTouched(name, true);

  const isRequired = required || Boolean(rules?.required);

  let control: FormFieldProps["children"];
  if (element) {
    const isCheckbox = element.type === Checkbox || element.type === Switch || element.props.type === "checkbox";
    control = cloneElement(element, {
      name,
      ...(isCheckbox ? { checked: Boolean(value) } : { value: value === undefined ? "" : value }),
      onChange: chain(element.props.onChange, handleChange),
      onBlur: chain(element.props.onBlur, handleBlur),
    });
  } else if (typeof children === "function") {
    control = ({ invalid, ...fieldProps }) =>
      children({
        field: {
          ...fieldProps,
          name,
          value,
          checked: Boolean(value),
          onChange: handleChange,
          onBlur: handleBlur,
        },
        meta: { error, touched, invalid: Boolean(invalid) },
        setValue,
      });
  }

  return (
    <FormField {...formFieldProps} htmlFor={id} required={isRequired} error={error}>
      {control}
    </FormField>
  );
}
