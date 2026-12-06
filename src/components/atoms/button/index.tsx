import type { ButtonHTMLAttributes } from "react";
import "./styles.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style */
  variant?: ButtonVariant;
  /** Height and padding, from the control-size tokens */
  size?: ButtonSize;
  /** Stretch to the container width */
  fullWidth?: boolean;
  /** Square button for a single icon (pass `aria-label`) */
  iconOnly?: boolean;
  type?: "button" | "submit" | "reset";
}

function Button({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  iconOnly = false,
  type = "button",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    "ds-button",
    `ds-button--${variant}`,
    `ds-button--${size}`,
    fullWidth ? "ds-button--full" : "",
    iconOnly ? "ds-button--icon" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
