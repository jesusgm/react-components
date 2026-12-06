import React from "react";
import PropTypes from "prop-types";
import "./styles.css";

const propTypes = {
  /** Visual style */
  variant: PropTypes.oneOf(["primary", "secondary", "ghost", "danger"]),
  /** Height and padding, from the control-size tokens */
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  /** Stretch to the container width */
  fullWidth: PropTypes.bool,
  /** Square button for a single icon (pass `aria-label`) */
  iconOnly: PropTypes.bool,
  disabled: PropTypes.bool,
  type: PropTypes.oneOf(["button", "submit", "reset"]),
  className: PropTypes.string,
  children: PropTypes.node,
};

function Button({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  iconOnly = false,
  type = "button",
  className = "",
  children,
  ...rest
}) {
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

Button.propTypes = propTypes;

export default Button;
