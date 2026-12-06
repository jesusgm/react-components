import type { ReactNode } from "react";

interface CellProps {
  children?: ReactNode;
  /** Render as a header cell (`<th>`) */
  head?: boolean;
}

function Cell({ head, children }: CellProps) {
  const Tag = head ? "th" : "td";
  return <Tag className={`ds-table__cell ${head ? "ds-table__cell--head" : ""}`}>{children}</Tag>;
}

export default Cell;
