import { useEffect, useState } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type AvatarSize = "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Image URL. When missing or failing to load, initials from `name` are shown */
  src?: string;
  /** Alternative text of the image. Defaults to `name` */
  alt?: string;
  /** Full name, used to compute the initials and the fallback accessible label */
  name?: string;
  /** Dimensions */
  size?: AvatarSize;
  /** Outline shape */
  shape?: AvatarShape;
}

/** Returns up to two uppercase initials from a name ("Ada Lovelace" -> "AL"). */
export function getInitials(name = ""): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return (first + last).toUpperCase();
}

function Avatar({
  src,
  alt,
  name,
  size = "md",
  shape = "circle",
  className,
  ...rest
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;
  const label = alt ?? name;
  const classes = cx("ds-avatar", `ds-avatar--${size}`, `ds-avatar--${shape}`, className);

  if (showImage) {
    return (
      <span className={classes} {...rest}>
        <img className="ds-avatar__image" src={src} alt={label ?? ""} onError={() => setFailed(true)} />
      </span>
    );
  }

  return (
    <span
      className={cx(classes, "ds-avatar--fallback")}
      role="img"
      aria-label={label || undefined}
      {...rest}
    >
      <span className="ds-avatar__initials" aria-hidden="true">
        {getInitials(name)}
      </span>
    </span>
  );
}

export default Avatar;
