import React from "react";
import { List } from "react-window";
import Row from "../row";
import "./style.css";

function RowComponent({ index, style, rows, increment }) {
  return <Row style={style} item={rows[index]} increment={() => increment(index)} />;
}

function Lista({ rows, increment }) {
  return (
    <div className="container">
      <List
        rowComponent={RowComponent}
        rowCount={rows.length}
        rowHeight={30}
        rowProps={{ rows, increment }}
        style={{ width: 500 }}
      />
    </div>
  );
}

export default Lista;
