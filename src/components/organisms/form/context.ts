import { createContext, useContext } from "react";
import type { FieldRegistration, FormApi, FormValidateOn, FormValues } from "./types";

export interface FormContextValue extends FormApi<FormValues> {
  validateOn: FormValidateOn;
  registerField: (name: string, registration: FieldRegistration) => () => void;
}

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(component: string): FormContextValue {
  const context = useContext(FormContext);
  if (!context) throw new Error(`${component} must be used inside <Form>`);
  return context;
}
