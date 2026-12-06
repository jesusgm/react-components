import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";

export type FormActionsAlign = "start" | "end" | "between" | "stretch";

export interface FormActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** How the buttons are distributed. Default "end" */
  align?: FormActionsAlign;
}

/** Footer slot for the form buttons (submit, cancel, reset). */
export function FormActions({ align = "end", className, ...rest }: FormActionsProps) {
  return <div className={cx("ds-form__actions", `ds-form__actions--${align}`, className)} {...rest} />;
}
