import type { FieldRules, FormValues } from "./types";

export const DEFAULT_REQUIRED_MESSAGE = "This field is required";

export function isEmptyValue(value: unknown): boolean {
  return (
    value == null ||
    value === false ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0)
  );
}

const lengthOf = (value: unknown) =>
  typeof value === "string" || Array.isArray(value) ? value.length : undefined;

const limit = (rule: number | { value: number; message: string }) =>
  typeof rule === "number" ? { value: rule, message: undefined } : rule;

/** Runs a field's rules in order and returns the first error message, if any. */
export function validateRules(value: unknown, values: FormValues, rules: FieldRules | undefined): string | undefined {
  if (!rules) return undefined;
  const empty = isEmptyValue(value);

  if (rules.required && empty) {
    return typeof rules.required === "string" ? rules.required : DEFAULT_REQUIRED_MESSAGE;
  }

  if (!empty) {
    const length = lengthOf(value);
    if (rules.minLength != null && length !== undefined) {
      const { value: min, message } = limit(rules.minLength);
      if (length < min) return message ?? `Must be at least ${min} characters`;
    }
    if (rules.maxLength != null && length !== undefined) {
      const { value: max, message } = limit(rules.maxLength);
      if (length > max) return message ?? `Must be at most ${max} characters`;
    }
    if (rules.pattern && typeof value === "string") {
      rules.pattern.value.lastIndex = 0;
      if (!rules.pattern.value.test(value)) return rules.pattern.message;
    }
  }

  return rules.validate?.(value, values) || undefined;
}
