import React from "react";
import PropTypes from "prop-types";

const propTypes = {
  children: PropTypes.any,
  head: PropTypes.bool
};

function Cell(props) {
  const Tag = props.head ? "th" : "td";
  return <Tag className={`ds-table__cell ${props.head ? "ds-table__cell--head" : ""}`}>{props.children}</Tag>;
}

Cell.propTypes = propTypes;

export default Cell;
