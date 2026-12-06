import { Fragment } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** Key combination rendered as separate keycaps joined by "+" (e.g. `["Ctrl", "K"]`). Takes precedence over `children` */
  keys?: string[];
}

function Kbd({ keys, className, children, ...rest }: KbdProps) {
  if (keys && keys.length > 0) {
    return (
      <kbd className={cx("ds-kbd-combo", className)} {...rest}>
        {keys.map((key, index) => (
          <Fragment key={`${key}-${index}`}>
            {index > 0 && (
              <span className="ds-kbd-combo__separator">+</span>
            )}
            <kbd className="ds-kbd">{key}</kbd>
          </Fragment>
        ))}
      </kbd>
    );
  }

  return (
    <kbd className={cx("ds-kbd", className)} {...rest}>
      {children}
    </kbd>
  );
}

export default Kbd;
