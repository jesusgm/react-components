import type { HTMLAttributes } from "react";
import Button from "../../atoms/button";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

/** A page number or a gap marker */
export type PageItem = number | "ellipsis";

export interface PaginationLabels {
  /** Accessible label of the previous button. Default "Previous page" */
  previous?: string;
  /** Accessible label of the next button. Default "Next page" */
  next?: string;
  /** Accessible label of a page button. Default `(n) => "Page " + n` */
  page?: (page: number) => string;
  /** Accessible label of the `<nav>` landmark. Default "Pagination" */
  nav?: string;
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Current page (1-based), controlled */
  page?: number;
  /** Initial page (1-based), uncontrolled. Default 1 */
  defaultPage?: number;
  /** Called with the new page (1-based) */
  onChange?: (page: number) => void;
  /** Total number of pages */
  pageCount: number;
  /** Pages shown on each side of the current one. Default 1 */
  siblingCount?: number;
  /** Pages always shown at the start and the end. Default 1 */
  boundaryCount?: number;
  /** Disable every control */
  disabled?: boolean;
  /** Overridable texts for screen readers */
  labels?: PaginationLabels;
}

const range = (start: number, end: number): number[] =>
  end < start ? [] : Array.from({ length: end - start + 1 }, (_, i) => start + i);

/**
 * Items to render for a pagination control: page numbers (1-based) and `"ellipsis"` gaps.
 * Always returns the same number of items for a given configuration (when there are enough pages),
 * so the control does not jump while moving between pages.
 */
export function getPageItems(
  page: number,
  pageCount: number,
  siblingCount = 1,
  boundaryCount = 1
): PageItem[] {
  if (pageCount <= 0) return [];
  const count = pageCount;
  const current = Math.min(Math.max(1, page), count);
  const sib = Math.max(0, siblingCount);
  const bnd = Math.max(0, boundaryCount);

  const startPages = range(1, Math.min(bnd, count));
  const endPages = range(Math.max(count - bnd + 1, bnd + 1), count);

  const siblingsStart = Math.max(Math.min(current - sib, count - bnd - sib * 2 - 1), bnd + 2);
  const siblingsEnd = Math.min(
    Math.max(current + sib, bnd + sib * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : count - 1
  );

  const items: PageItem[] = [...startPages];

  if (siblingsStart > bnd + 2) items.push("ellipsis");
  else if (bnd + 1 < count - bnd) items.push(bnd + 1);

  items.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < count - bnd - 1) items.push("ellipsis");
  else if (count - bnd > bnd) items.push(count - bnd);

  items.push(...endPages);

  // Remove duplicates/out of range numbers that can appear with boundaryCount = 0
  const seen = new Set<number>();
  return items.filter((item) => {
    if (item === "ellipsis") return true;
    if (item < 1 || item > count || seen.has(item)) return false;
    seen.add(item);
    return true;
  });
}

function Pagination({
  page: pageProp,
  defaultPage = 1,
  onChange,
  pageCount,
  siblingCount = 1,
  boundaryCount = 1,
  disabled = false,
  labels,
  className,
  ...rest
}: PaginationProps) {
  const [page, setPage] = useControllableState(pageProp, defaultPage, onChange);
  const count = Math.max(1, pageCount);
  const current = Math.min(Math.max(1, page), count);
  const {
    previous = "Previous page",
    next = "Next page",
    page: pageLabel = (n: number) => `Page ${n}`,
    nav = "Pagination",
  } = labels ?? {};

  const go = (target: number) => {
    const clamped = Math.min(Math.max(1, target), count);
    if (clamped !== current) setPage(clamped);
  };

  const items = getPageItems(current, count, siblingCount, boundaryCount);

  return (
    <nav aria-label={nav} className={cx("ds-pagination", className)} {...rest}>
      <ul className="ds-pagination__list">
        <li className="ds-pagination__item">
          <Button
            size="sm"
            variant="ghost"
            iconOnly
            aria-label={previous}
            disabled={disabled || current <= 1}
            onClick={() => go(current - 1)}
          >
            <span aria-hidden="true">{"‹"}</span>
          </Button>
        </li>
        {items.map((item, i) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${i}`} className="ds-pagination__item">
              <span className="ds-pagination__ellipsis" aria-hidden="true">
                …
              </span>
            </li>
          ) : (
            <li key={item} className="ds-pagination__item">
              <Button
                size="sm"
                variant={item === current ? "primary" : "ghost"}
                className="ds-pagination__page"
                aria-label={pageLabel(item)}
                aria-current={item === current ? "page" : undefined}
                disabled={disabled}
                onClick={() => go(item)}
              >
                {item}
              </Button>
            </li>
          )
        )}
        <li className="ds-pagination__item">
          <Button
            size="sm"
            variant="ghost"
            iconOnly
            aria-label={next}
            disabled={disabled || current >= count}
            onClick={() => go(current + 1)}
          >
            <span aria-hidden="true">{"›"}</span>
          </Button>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
