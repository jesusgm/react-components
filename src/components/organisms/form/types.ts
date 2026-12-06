import type { ReactNode } from "react";
import type { FormFieldControlProps } from "../../molecules/form-field";

/** Shape of the form values: a flat object keyed by field name */
export type FormValues = Record<string, unknown>;

/** Error message per field name */
export type FormErrors = Partial<Record<string, string>>;

/** Whether each field has been visited (blurred) or submitted */
export type FormTouched = Partial<Record<string, boolean>>;

/** When field errors are computed and shown */
export type FormValidateOn = "submit" | "blur" | "change";

/** A length limit, with an optional custom message */
export type FieldLengthRule = number | { value: number; message: string };

/** Declarative validation rules of a `Field`, run in this order */
export interface FieldRules {
  /** The value must not be empty (`""`, whitespace, `null`, `undefined`, `false` or `[]`). A string is the message */
  required?: boolean | string;
  /** Minimum length of a string or array value */
  minLength?: FieldLengthRule;
  /** Maximum length of a string or array value */
  maxLength?: FieldLengthRule;
  /** The string value must match `value` */
  pattern?: { value: RegExp; message: string };
  /** Custom check; return an error message or `undefined` */
  validate?: (value: unknown, values: FormValues) => string | undefined;
}

/** State and actions of a form, returned by `useForm()` and passed to a render-function child */
export interface FormApi<V extends FormValues = FormValues> {
  /** Current values */
  values: V;
  /** Current error per field (computed for every field; `Field` shows it once the field is touched) */
  errors: FormErrors;
  /** Fields that have been blurred or submitted */
  touched: FormTouched;
  /** True while an async validation or `onSubmit` is running */
  isSubmitting: boolean;
  /** True when there are no errors */
  isValid: boolean;
  /** Number of submit attempts since the last reset */
  submitCount: number;
  /** Sets one value */
  setValue: (name: string, value: unknown) => void;
  /** Marks a field as touched (and validates it, depending on `validateOn`) */
  setFieldTouched: (name: string, touched?: boolean, shouldValidate?: boolean) => void;
  /** Sets or clears the error of one field (e.g. from a server response) */
  setFieldError: (name: string, error: string | undefined) => void;
  /** Replaces every error */
  setErrors: (errors: FormErrors) => void;
  /** Restores `initialValues` (or the given values) and clears errors, touched and submit count */
  reset: (values?: V) => void;
  /** Validates and, when valid, calls `onSubmit` */
  submit: () => Promise<void>;
}

/** Helpers passed as the second argument of `onSubmit` */
export interface FormSubmitHelpers<V extends FormValues = FormValues> {
  /** Restores the initial (or given) values */
  reset: (values?: V) => void;
  /** Replaces every error, e.g. with server-side validation results */
  setErrors: (errors: FormErrors) => void;
  /** Sets or clears the error of one field */
  setFieldError: (name: string, error: string | undefined) => void;
}

/** Argument of a `Field` render-prop child */
export interface FieldRenderProps {
  /** Props to spread on the control */
  field: Omit<FormFieldControlProps, "invalid"> & {
    name: string;
    value: unknown;
    /** For checkbox-like controls */
    checked: boolean;
    /** Accepts a change event or a raw value */
    onChange: (eventOrValue: unknown) => void;
    onBlur: () => void;
  };
  /** Validation state */
  meta: {
    /** Error to display (only once the field is touched) */
    error?: string;
    touched: boolean;
    invalid: boolean;
  };
  /** Sets the field's value directly */
  setValue: (value: unknown) => void;
}

/** Internal registration of a mounted Field */
export interface FieldRegistration {
  getRules: () => FieldRules | undefined;
  getElement: () => HTMLElement | null;
}

export type FormChildren<V extends FormValues> = ReactNode | ((form: FormApi<V>) => ReactNode);
