import React from "react";
import Button from "../../../atoms/button";

function Row({ style, item, increment }) {
  return (
    <div className="ds-virtual-list__row" style={style}>
      <span className="ds-virtual-list__index">{item.index}</span>
      <span className="ds-virtual-list__value">Value {item.value}</span>
      <Button variant="ghost" size="sm" iconOnly aria-label="Incrementar" onClick={() => increment()}>
        +
      </Button>
    </div>
  );
}

export default Row;
