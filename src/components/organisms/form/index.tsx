import { useCallback, useRef, useState } from "react";
import type { FormEvent, FormHTMLAttributes } from "react";
import { getFocusable } from "../../hooks";
import { cx } from "../../utils/cx";
import { FormContext, useFormContext } from "./context";
import type { FormContextValue } from "./context";
import type {
  FieldRegistration,
  FormApi,
  FormChildren,
  FormErrors,
  FormSubmitHelpers,
  FormTouched,
  FormValidateOn,
  FormValues,
} from "./types";
import { validateRules } from "./validation";
import "./styles.css";

export { Field } from "./field";
export type { FieldProps } from "./field";
export { FormActions } from "./form-actions";
export type { FormActionsProps, FormActionsAlign } from "./form-actions";
export type {
  FieldLengthRule,
  FieldRenderProps,
  FieldRules,
  FormApi,
  FormErrors,
  FormSubmitHelpers,
  FormTouched,
  FormValidateOn,
  FormValues,
} from "./types";

export interface FormProps<V extends FormValues = FormValues>
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "children"> {
  /** Starting values, keyed by field name. Give every field a value (e.g. `""`, `false`, `0`, or `null` for a NumberStepper) */
  initialValues: V;
  /** Form-level validation. Return (or resolve) an error message per field name */
  validate?: (values: V) => FormErrors | Promise<FormErrors>;
  /** Called with the values when the form is submitted and valid. May return a promise */
  onSubmit?: (values: V, helpers: FormSubmitHelpers<V>) => void | Promise<unknown>;
  /** When errors are computed and shown. Default "blur". After the first submit, changes always re-validate */
  validateOn?: FormValidateOn;
  /** Content, or a function receiving the form API */
  children?: FormChildren<V>;
}

type Result = FormErrors | Promise<FormErrors>;

const isPromise = (value: unknown): value is Promise<FormErrors> =>
  value != null && typeof (value as Promise<unknown>).then === "function";

const clean = (errors: FormErrors | undefined | void): FormErrors => {
  const out: FormErrors = {};
  if (errors) for (const [name, message] of Object.entries(errors)) if (message) out[name] = message;
  return out;
};

const escapeName = (name: string) => name.replace(/["\\]/g, "\\$&");

/** Access the state and actions of the enclosing `<Form>`. */
export function useForm<V extends FormValues = FormValues>(): FormApi<V> {
  return useFormContext("useForm") as unknown as FormApi<V>;
}

/** Lightweight, dependency-free form state, validation and submit orchestration. */
function Form<V extends FormValues = FormValues>({
  initialValues,
  validate,
  onSubmit,
  validateOn = "blur",
  className,
  children,
  onReset,
  ...rest
}: FormProps<V>) {
  const [values, setValuesState] = useState<V>(initialValues);
  const [errors, setErrorsState] = useState<FormErrors>({});
  const [touched, setTouchedState] = useState<FormTouched>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitCount, setSubmitCountState] = useState(0);

  // Refs mirror the state so callbacks always read the latest values.
  const valuesRef = useRef(values);
  const errorsRef = useRef(errors);
  const touchedRef = useRef(touched);
  const submitCountRef = useRef(0);
  const submittingRef = useRef(false);
  const runRef = useRef(0);
  const fieldsRef = useRef(new Map<string, FieldRegistration>());
  const formRef = useRef<HTMLFormElement>(null);
  const propsRef = useRef({ initialValues, validate, onSubmit, validateOn });
  propsRef.current = { initialValues, validate, onSubmit, validateOn };

  const setValuesSync = (next: V) => {
    valuesRef.current = next;
    setValuesState(next);
  };
  const setErrors = useCallback((next: FormErrors) => {
    errorsRef.current = clean(next);
    setErrorsState(errorsRef.current);
  }, []);
  const setTouched = (next: FormTouched) => {
    touchedRef.current = next;
    setTouchedState(next);
  };
  const setSubmitCount = (next: number) => {
    submitCountRef.current = next;
    setSubmitCountState(next);
  };

  /** Field rules + form-level validate. Synchronous unless `validate` returns a promise. */
  const runValidation = (vals: V): Result => {
    const fieldErrors: FormErrors = {};
    fieldsRef.current.forEach((registration, name) => {
      const message = validateRules(vals[name], vals, registration.getRules());
      if (message) fieldErrors[name] = message;
    });
    const formResult = propsRef.current.validate?.(vals);
    if (isPromise(formResult)) return formResult.then((formErrors) => ({ ...clean(formErrors), ...fieldErrors }));
    return { ...clean(formResult), ...fieldErrors };
  };

  /** Validates and stores the errors, ignoring results of outdated async runs. */
  const applyValidation = (vals: V) => {
    const run = ++runRef.current;
    const result = runValidation(vals);
    if (isPromise(result)) {
      result.then(
        (next) => {
          if (run === runRef.current) setErrors(next);
        },
        () => undefined
      );
    } else {
      setErrors(result);
    }
  };

  const setValue = (name: string, value: unknown) => {
    const next = { ...valuesRef.current, [name]: value } as V;
    setValuesSync(next);
    if (propsRef.current.validateOn === "change" || submitCountRef.current > 0 || errorsRef.current[name]) {
      applyValidation(next);
    }
  };

  const setFieldTouched = (name: string, isTouched = true, shouldValidate?: boolean) => {
    setTouched({ ...touchedRef.current, [name]: isTouched });
    const validateNow = shouldValidate ?? (propsRef.current.validateOn !== "submit" || submitCountRef.current > 0);
    if (validateNow) applyValidation(valuesRef.current);
  };

  const setFieldError = (name: string, error: string | undefined) => {
    setErrors({ ...errorsRef.current, [name]: error });
  };

  const reset = (next?: V) => {
    runRef.current++;
    setValuesSync(next ?? propsRef.current.initialValues);
    setErrors({});
    setTouched({});
    setSubmitCount(0);
  };

  const focusFirstInvalid = (errs: FormErrors) => {
    const form = formRef.current;
    const targets = Object.keys(errs)
      .map((name) => {
        const element =
          fieldsRef.current.get(name)?.getElement() ?? form?.querySelector<HTMLElement>(`[name="${escapeName(name)}"]`) ?? null;
        if (!element) return null;
        const isNativeControl = /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(element.tagName);
        return isNativeControl || element.tabIndex >= 0 ? element : (getFocusable(element)[0] ?? null);
      })
      .filter((el): el is HTMLElement => el != null)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    targets[0]?.focus();
  };

  const submit = async () => {
    if (submittingRef.current) return;
    const vals = valuesRef.current;
    const allTouched: FormTouched = { ...touchedRef.current };
    for (const name of [...Object.keys(vals), ...fieldsRef.current.keys()]) allTouched[name] = true;
    setTouched(allTouched);
    setSubmitCount(submitCountRef.current + 1);

    const run = ++runRef.current;
    submittingRef.current = true;
    try {
      let result = runValidation(vals);
      if (isPromise(result)) {
        setIsSubmitting(true);
        result = await result;
      }
      if (run === runRef.current) setErrors(result);
      if (Object.keys(result).length > 0) {
        focusFirstInvalid(result);
        return;
      }
      const handler = propsRef.current.onSubmit;
      if (handler) {
        const pending = handler(vals, { reset, setErrors, setFieldError });
        if (isPromise(pending)) {
          setIsSubmitting(true);
          await pending;
        }
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const registerField = useCallback((name: string, registration: FieldRegistration) => {
    fieldsRef.current.set(name, registration);
    return () => {
      if (fieldsRef.current.get(name) === registration) fieldsRef.current.delete(name);
    };
  }, []);

  const api: FormContextValue = {
    values,
    errors,
    touched,
    isSubmitting,
    isValid: Object.keys(errors).length === 0,
    submitCount,
    setValue,
    setFieldTouched,
    setFieldError,
    setErrors,
    reset: reset as (values?: FormValues) => void,
    submit,
    validateOn,
    registerField,
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit().catch((error: unknown) => {
      // Surface errors thrown by onSubmit without leaving an unhandled rejection.
      console.error(error);
    });
  };

  const handleReset = (event: FormEvent<HTMLFormElement>) => {
    onReset?.(event);
    event.preventDefault();
    reset();
  };

  return (
    <FormContext.Provider value={api}>
      <form
        ref={formRef}
        noValidate
        className={cx("ds-form", className)}
        aria-busy={isSubmitting || undefined}
        onSubmit={handleSubmit}
        onReset={handleReset}
        {...rest}
      >
        {typeof children === "function" ? children(api as unknown as FormApi<V>) : children}
      </form>
    </FormContext.Provider>
  );
}

export default Form;
