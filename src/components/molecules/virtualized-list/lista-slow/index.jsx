import React from "react";
import Row from "../row";
import "../lista/styles.css";

/** Non-virtualized version, kept to compare performance with VirtualizedList. */
function SlowList({ rows, increment }) {
  return (
    <div className="ds-virtual-list">
      {rows.map((row) => (
        <Row key={row.index} item={row} increment={() => increment(row.index)} />
      ))}
    </div>
  );
}

export default SlowList;
