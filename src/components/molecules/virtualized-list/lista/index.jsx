import React from "react";
import PropTypes from "prop-types";
import { List } from "react-window";
import Row from "../row";
import "./styles.css";

const propTypes = {
  /** Rows: { index, value } */
  rows: PropTypes.array.isRequired,
  /** Called with the row index when "+" is clicked */
  increment: PropTypes.func.isRequired,
  /** Visible height of the list (px) */
  height: PropTypes.number,
};

function RowComponent({ index, style, rows, increment }) {
  return <Row style={style} item={rows[index]} increment={() => increment(index)} />;
}

function VirtualizedList({ rows, increment, height = 400 }) {
  return (
    <div className="ds-virtual-list" style={{ height }}>
      <List rowComponent={RowComponent} rowCount={rows.length} rowHeight={40} rowProps={{ rows, increment }} />
    </div>
  );
}

VirtualizedList.propTypes = propTypes;

export default VirtualizedList;
