import type { AnchorHTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type LinkVariant = "default" | "subtle" | "standalone";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Visual style: `default` (underlined primary), `subtle` (inherits color), `standalone` (no underline until hover) */
  variant?: LinkVariant;
  /** Opens in a new tab with safe `rel` and an announced hint */
  external?: boolean;
  /** Visually hidden text appended to external links */
  externalLabel?: string;
}

function Link({
  variant = "default",
  external = false,
  externalLabel = " (opens in a new tab)",
  className,
  children,
  target,
  rel,
  ...rest
}: LinkProps) {
  return (
    <a
      className={cx("ds-link", `ds-link--${variant}`, className)}
      target={external ? "_blank" : target}
      rel={external ? "noopener noreferrer" : rel}
      {...rest}
    >
      {children}
      {external && (
        <>
          <svg className="ds-link__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path
              d="M9 3h4v4M13 3L7 9M11 9.5V13H3V5h3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="ds-link__hidden">{externalLabel}</span>
        </>
      )}
    </a>
  );
}

export default Link;
