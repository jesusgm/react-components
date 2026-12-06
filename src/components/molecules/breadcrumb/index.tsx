import { useState, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface BreadcrumbItem {
  /** Text or content of the item */
  label: ReactNode;
  /** Link target. Without it (and without `onClick`) the item is plain text */
  href?: string;
  /** Click handler; renders a button when there is no `href` */
  onClick?: () => void;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Path from the root to the current page; the last item is the current page */
  items: BreadcrumbItem[];
  /** Separator between items. Default "/" */
  separator?: ReactNode;
  /** Collapse the middle items into an "…" button when there are more items than this */
  maxItems?: number;
  /** Accessible label of the `<nav>`. Default "Breadcrumb" */
  "aria-label"?: string;
  /** Accessible label of the "…" button. Default "Show full path" */
  expandLabel?: string;
}

function Breadcrumb({
  items,
  separator = "/",
  maxItems,
  "aria-label": ariaLabel = "Breadcrumb",
  expandLabel = "Show full path",
  className,
  ...rest
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const lastIndex = items.length - 1;
  const collapse = !expanded && maxItems != null && maxItems >= 2 && items.length > maxItems;
  const tailCount = collapse ? Math.max(1, (maxItems as number) - 1) : 0;

  type Entry = { kind: "item"; item: BreadcrumbItem; index: number } | { kind: "ellipsis" };
  const entries: Entry[] = collapse
    ? [
        { kind: "item", item: items[0], index: 0 },
        { kind: "ellipsis" },
        ...items.slice(items.length - tailCount).map((item, i) => ({
          kind: "item" as const,
          item,
          index: items.length - tailCount + i,
        })),
      ]
    : items.map((item, index) => ({ kind: "item" as const, item, index }));

  const renderItem = (item: BreadcrumbItem, index: number) => {
    if (index === lastIndex) {
      return (
        <span className="ds-breadcrumb__current" aria-current="page">
          {item.label}
        </span>
      );
    }
    if (item.href != null) {
      return (
        <a className="ds-breadcrumb__link" href={item.href} onClick={item.onClick}>
          {item.label}
        </a>
      );
    }
    if (item.onClick) {
      return (
        <button type="button" className="ds-breadcrumb__link ds-breadcrumb__button" onClick={item.onClick}>
          {item.label}
        </button>
      );
    }
    return <span className="ds-breadcrumb__text">{item.label}</span>;
  };

  return (
    <nav aria-label={ariaLabel} className={cx("ds-breadcrumb", className)} {...rest}>
      <ol className="ds-breadcrumb__list">
        {entries.map((entry, i) => {
          const isLast = i === entries.length - 1;
          return (
            <li key={entry.kind === "item" ? entry.index : "ellipsis"} className="ds-breadcrumb__item">
              {entry.kind === "ellipsis" ? (
                <button
                  type="button"
                  className="ds-breadcrumb__link ds-breadcrumb__button ds-breadcrumb__ellipsis"
                  aria-label={expandLabel}
                  onClick={() => setExpanded(true)}
                >
                  …
                </button>
              ) : (
                renderItem(entry.item, entry.index)
              )}
              {!isLast && (
                <span className="ds-breadcrumb__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
