import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type ButtonGroupOrientation = "horizontal" | "vertical";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Layout direction of the buttons */
  orientation?: ButtonGroupOrientation;
  /** Join the buttons visually (shared borders, outer corners only). When false they are just spaced */
  attached?: boolean;
}

/** Groups related `Button`s (role="group"). Give it an `aria-label` describing the group. */
export function ButtonGroup({ orientation = "horizontal", attached = true, className, ...rest }: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cx(
        "ds-button-group",
        `ds-button-group--${orientation}`,
        attached && "ds-button-group--attached",
        className
      )}
      {...rest}
    />
  );
}
