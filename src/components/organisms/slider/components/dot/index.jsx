import React from "react";
import PropTypes from "prop-types";

const propTypes = {
  active: PropTypes.bool,
  onClick: PropTypes.func
};

const Dot = ({ active, onClick }) => (
  <button
    type="button"
    aria-label="Ir a la imagen"
    aria-current={active ? "true" : undefined}
    onClick={() => onClick()}
    className={`ds-slider__dot ${active ? "ds-slider__dot--active" : ""}`}
  />
);

Dot.propTypes = propTypes;

export default Dot;
