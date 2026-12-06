import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
export type TextElement = "p" | "span" | "div" | "small" | "strong" | "em" | "label";
export type TextSize = "xs" | "sm" | "md" | "lg";
export type TextTone = "default" | "muted" | "subtle" | "primary" | "success" | "warning" | "danger";
export type TextWeight = "regular" | "medium" | "semibold" | "bold";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Semantic level, renders `h1`..`h6` */
  level?: HeadingLevel;
  /** Visual size override (font-size token). Defaults to a size matching the level */
  size?: HeadingSize;
}

const defaultHeadingSize: Record<HeadingLevel, HeadingSize> = {
  1: "4xl",
  2: "3xl",
  3: "2xl",
  4: "xl",
  5: "lg",
  6: "md",
};

export function Heading({ level = 2, size, className, children, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      className={cx("ds-heading", `ds-heading--${size ?? defaultHeadingSize[level]}`, className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** Element to render */
  as?: TextElement;
  /** Font size */
  size?: TextSize;
  /** Text color */
  tone?: TextTone;
  /** Font weight */
  weight?: TextWeight;
  /** Cut the text to one line with an ellipsis */
  truncate?: boolean;
  /** `for` attribute, when rendered as `label` */
  htmlFor?: string;
}

function Text({
  as: Tag = "p",
  size = "md",
  tone = "default",
  weight = "regular",
  truncate = false,
  className,
  children,
  ...rest
}: TextProps) {
  return (
    <Tag
      className={cx(
        "ds-text",
        `ds-text--${size}`,
        `ds-text--tone-${tone}`,
        `ds-text--weight-${weight}`,
        truncate && "ds-text--truncate",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Text;
