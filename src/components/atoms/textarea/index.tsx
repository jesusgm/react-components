import { forwardRef, useCallback, useLayoutEffect, useRef } from "react";
import type { ChangeEvent, TextareaHTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type TextareaResize = "none" | "vertical" | "both";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Marks the value as invalid (sets `aria-invalid` and a danger border) */
  invalid?: boolean;
  /** Which directions the user can resize the field in. Ignored (forced to `none`) when `autoResize` is on */
  resize?: TextareaResize;
  /** Grow the height automatically to fit the content */
  autoResize?: boolean;
  /** Stretch to the container width */
  fullWidth?: boolean;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid = false, resize = "vertical", autoResize = false, fullWidth = false, rows = 3, className, onChange, value, ...rest },
  forwardedRef
) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);

  const setRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );

  const fit = useCallback(() => {
    const el = innerRef.current;
    if (!el || !autoResize) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [autoResize]);

  // Re-fit when the controlled value changes or autoResize is toggled.
  useLayoutEffect(() => {
    if (autoResize) fit();
    else if (innerRef.current) innerRef.current.style.height = "";
  }, [autoResize, fit, value]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    fit();
    onChange?.(event);
  };

  return (
    <textarea
      ref={setRef}
      rows={rows}
      value={value}
      aria-invalid={invalid || undefined}
      onChange={handleChange}
      className={cx(
        "ds-textarea",
        `ds-textarea--resize-${autoResize ? "none" : resize}`,
        autoResize && "ds-textarea--auto",
        invalid && "ds-textarea--invalid",
        fullWidth && "ds-textarea--full",
        className
      )}
      {...rest}
    />
  );
});

export default Textarea;
