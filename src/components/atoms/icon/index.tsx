import "@fortawesome/fontawesome-free/css/all.min.css";
import "line-awesome/dist/line-awesome/css/line-awesome.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles.css";

/** Icon font: Font Awesome 5 (`fa`), Line Awesome (`la`) or Bootstrap Icons (`bootstrap`) */
export type IconFont = "fa" | "la" | "bootstrap";

/**
 * Icon size. `xs`, `sm`, `lg` and `2x`…`10x` follow the Font Awesome scale;
 * Bootstrap icons use the `--icon-size-*` tokens (`sm`, `lg`, `xl`).
 */
export type IconSize = "xs" | "sm" | "lg" | "xl" | "2x" | "3x" | "4x" | "5x" | "6x" | "7x" | "8x" | "9x" | "10x";

export interface IconProps {
  /** Icon font */
  font?: IconFont;
  /** Icon name without prefix (e.g. `bell` → `fa-bell`, `la-bell` or `bi-bell`) */
  name: string;
  /** Use the brands set (Font Awesome / Line Awesome only) */
  brand?: boolean;
  /** Rotate continuously (Font Awesome / Line Awesome only) */
  spin?: boolean;
  /** Rotate in 8 steps (Font Awesome / Line Awesome only) */
  pulse?: boolean;
  size?: IconSize;
  className?: string;
}

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(" ");

function Icon({ font = "fa", name, brand = false, spin = false, size, pulse = false, className }: IconProps) {
  if (font === "bootstrap") {
    return (
      <i
        aria-hidden="true"
        className={cx("ds-icon", "ds-icon--bootstrap", size && `ds-icon--${size}`, "bi", `bi-${name}`, className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cx(
        "ds-icon",
        brand ? `${font}b` : font,
        spin && `${font}-spin`,
        pulse && `${font}-pulse`,
        size && `${font}-${size}`,
        `${font}-${name}`,
        className
      )}
    />
  );
}

export default Icon;
