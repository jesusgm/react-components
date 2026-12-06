import React, { useState } from "react";
import PropTypes from "prop-types";
import Draggable from "./draggable";
import Button from "../../atoms/button";
import "./styles.css";

const propTypes = {
  types: PropTypes.array,
  value: PropTypes.array,
  /** Text shown while the list is empty */
  emptyText: PropTypes.string,
};

function DropableList({ types = [], value, emptyText = "Arrastra elementos aquí" }) {
  const [list, setList] = useState(value ? value : []);
  const [over, setOver] = useState(false);

  const accepts = (e) => types.some((t) => e.dataTransfer.types.includes(t));

  const onDragOver = (e) => {
    if (accepts(e)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      setOver(true);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    const type = types.find((t) => e.dataTransfer.types.includes(t));
    if (!type) return;
    const item = JSON.parse(e.dataTransfer.getData(type));
    setList((prev) => [...prev, item]);
  };

  const remove = (i) => setList((prev) => prev.filter((elm, index) => index !== i));

  return (
    <div
      className={`ds-dropable-list ${over ? "ds-dropable-list--over" : ""}`}
      onDragOver={onDragOver}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      {list.length === 0 ? <p className="ds-dropable-list__empty">{emptyText}</p> : null}
      <ul className="ds-dropable-list__items">
        {list.map((listItem, pos) => (
          <li key={`${listItem.id}-${pos}`} className="ds-dropable-list__item">
            <span>{listItem.name}</span>
            <Button variant="ghost" size="sm" onClick={() => remove(pos)}>
              Eliminar
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

DropableList.propTypes = propTypes;

export { Draggable };
export default DropableList;
