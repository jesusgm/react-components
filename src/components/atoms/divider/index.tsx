import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type DividerOrientation = "horizontal" | "vertical";

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  /** Direction of the line */
  orientation?: DividerOrientation;
  /** Optional label rendered in the middle of the line */
  children?: ReactNode;
}

function Divider({ orientation = "horizontal", className, children, ...rest }: DividerProps) {
  const classes = cx("ds-divider", `ds-divider--${orientation}`, className);
  const hasLabel = children !== undefined && children !== null && children !== false && children !== "";

  if (hasLabel) {
    return (
      <div
        role="separator"
        aria-orientation={orientation}
        className={cx(classes, "ds-divider--labelled")}
        {...rest}
      >
        <span className="ds-divider__label">{children}</span>
      </div>
    );
  }

  return <hr aria-orientation={orientation} className={classes} {...rest} />;
}

export default Divider;
