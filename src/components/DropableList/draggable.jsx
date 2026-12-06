import React from "react";
import PropTypes from "prop-types";

const propTypes = {
  /** Data type used to match Droppable `types` */
  type: PropTypes.string.isRequired,
  /** Serialized data transferred on drop */
  data: PropTypes.string.isRequired,
  children: PropTypes.node,
};

function Draggable({ type, data, children, ...rest }) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(type, data);
        e.dataTransfer.effectAllowed = "copy";
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

Draggable.propTypes = propTypes;

export default Draggable;
