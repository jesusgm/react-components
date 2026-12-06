import Row from "../row";
import type { RowData } from "../types";
import "../lista/styles.css";

export interface SlowListProps {
  /** Rows to render (all of them are mounted) */
  rows: RowData[];
  /** Called with the row index when "+" is clicked */
  increment: (index: number) => void;
}

/** Non-virtualized version, kept to compare performance with VirtualizedList. */
function SlowList({ rows, increment }: SlowListProps) {
  return (
    <div className="ds-virtual-list">
      {rows.map((row) => (
        <Row key={row.index} item={row} increment={() => increment(row.index)} />
      ))}
    </div>
  );
}

export default SlowList;
