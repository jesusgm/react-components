import React, { useState } from "react";
import PropTypes from "prop-types";
import Draggable from "./draggable";
import "./styles.css";

const propTypes = {
  types: PropTypes.array,
  value: PropTypes.array,
};

function DropableList({ types = [], value }) {
  const [list, setList] = useState(value ? value : []);

  const accepts = (e) => types.some((t) => e.dataTransfer.types.includes(t));

  const onDragOver = (e) => {
    if (accepts(e)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    const type = types.find((t) => e.dataTransfer.types.includes(t));
    if (!type) return;
    const item = JSON.parse(e.dataTransfer.getData(type));
    setList((prev) => [...prev, item]);
  };

  const remove = (i) => setList((prev) => prev.filter((elm, index) => index !== i));

  return (
    <div onDragOver={onDragOver} onDrop={onDrop}>
      <ul className="dropable-list">
        {list.map((listItem, pos) => (
          <li key={`${listItem.id}-${pos}`}>
            {listItem.name}
            <button onClick={() => remove(pos)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

DropableList.propTypes = propTypes;

export { Draggable };
export default DropableList;
