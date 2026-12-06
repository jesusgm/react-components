import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface VisuallyHiddenProps extends HTMLAttributes<HTMLElement> {
  /** Element to render */
  as?: "span" | "div";
}

function VisuallyHidden({ as: Tag = "span", className, ...rest }: VisuallyHiddenProps) {
  return <Tag className={cx("ds-visually-hidden", className)} {...rest} />;
}

export default VisuallyHidden;
