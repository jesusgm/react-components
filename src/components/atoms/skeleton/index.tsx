import type { CSSProperties, HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type SkeletonVariant = "text" | "rect" | "circle";

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /** Shape of the placeholder */
  variant?: SkeletonVariant;
  /** Width (number in px or any CSS length) */
  width?: number | string;
  /** Height (number in px or any CSS length) */
  height?: number | string;
  /** Number of lines, for the `text` variant. The last line is shorter */
  lines?: number;
}

const toLength = (v: number | string | undefined) => (typeof v === "number" ? `${v}px` : v);

/** Loading placeholder. Hidden from assistive technology. */
function Skeleton({
  variant = "text",
  width,
  height,
  lines = 1,
  className,
  style,
  ...rest
}: SkeletonProps) {
  const size: CSSProperties = { width: toLength(width), height: toLength(height) };
  if (variant === "circle" && width !== undefined && height === undefined) size.height = size.width;

  if (variant === "text" && lines > 1) {
    return (
      <span
        className={cx("ds-skeleton-group", className)}
        aria-hidden="true"
        style={{ width: size.width, ...style }}
        {...rest}
      >
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className={cx("ds-skeleton", "ds-skeleton--text", i === lines - 1 && "ds-skeleton--last")}
            style={{ height: size.height }}
          />
        ))}
      </span>
    );
  }

  return (
    <span
      className={cx("ds-skeleton", `ds-skeleton--${variant}`, className)}
      aria-hidden="true"
      style={{ ...size, ...style }}
      {...rest}
    />
  );
}

export default Skeleton;
