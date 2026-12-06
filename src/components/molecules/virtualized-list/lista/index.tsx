import { List, type RowComponentProps } from "react-window";
import Row from "../row";
import type { RowData } from "../types";
import "./styles.css";

export interface VirtualizedListProps {
  /** Rows to render (only the visible ones are mounted) */
  rows: RowData[];
  /** Called with the row index when "+" is clicked */
  increment: (index: number) => void;
  /** Visible height of the list (px) */
  height?: number;
}

type ExtraRowProps = Pick<VirtualizedListProps, "rows" | "increment">;

function RowComponent({ index, style, rows, increment }: RowComponentProps<ExtraRowProps>) {
  return <Row style={style} item={rows[index]} increment={() => increment(index)} />;
}

function VirtualizedList({ rows, increment, height = 400 }: VirtualizedListProps) {
  return (
    <div className="ds-virtual-list" style={{ height }}>
      <List rowComponent={RowComponent} rowCount={rows.length} rowHeight={40} rowProps={{ rows, increment }} />
    </div>
  );
}

export default VirtualizedList;
