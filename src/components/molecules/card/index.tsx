import type { HTMLAttributes, ImgHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type CardVariant = "outlined" | "elevated" | "filled";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Root element. Use "article" for self-contained content. Default "div" */
  as?: "div" | "article" | "section";
  /** Visual style. Default "outlined" */
  variant?: CardVariant;
  /** Inner spacing of the header, body and footer. Default "md" */
  padding?: CardPadding;
  /** Hover and focus styles for clickable cards (put a link or button inside, or pass `onClick` + `tabIndex`) */
  interactive?: boolean;
}

function Card({
  as: Tag = "div",
  variant = "outlined",
  padding = "md",
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      className={cx(
        "ds-card",
        `ds-card--${variant}`,
        `ds-card--padding-${padding}`,
        interactive && "ds-card--interactive",
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Main heading of the card */
  title?: ReactNode;
  /** Secondary text under the title */
  subtitle?: ReactNode;
  /** Slot on the right, e.g. a menu or icon button */
  actions?: ReactNode;
}

/** Header with a title, subtitle and an actions slot */
export function CardHeader({ title, subtitle, actions, className, children, ...rest }: CardHeaderProps) {
  return (
    <div className={cx("ds-card__header", className)} {...rest}>
      <div className="ds-card__heading">
        {title != null && <div className="ds-card__title">{title}</div>}
        {subtitle != null && <div className="ds-card__subtitle">{subtitle}</div>}
        {children}
      </div>
      {actions != null && <div className="ds-card__actions">{actions}</div>}
    </div>
  );
}

export type CardBodyProps = HTMLAttributes<HTMLDivElement>;

/** Main content of the card */
export function CardBody({ className, ...rest }: CardBodyProps) {
  return <div className={cx("ds-card__body", className)} {...rest} />;
}

export type CardFooterProps = HTMLAttributes<HTMLDivElement>;

/** Bottom area, usually for actions */
export function CardFooter({ className, ...rest }: CardFooterProps) {
  return <div className={cx("ds-card__footer", className)} {...rest} />;
}

export interface CardMediaProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Image URL */
  src: string;
  /** Alternative text. Use "" for decorative images */
  alt: string;
}

/** Full-bleed image */
export function CardMedia({ className, alt, ...rest }: CardMediaProps) {
  return <img className={cx("ds-card__media", className)} alt={alt} {...rest} />;
}

export default Card;
