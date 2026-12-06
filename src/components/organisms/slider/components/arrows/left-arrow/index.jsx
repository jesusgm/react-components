import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";

const LeftArrow = props => {
  return (
    <button type="button" className="ds-slider__arrow ds-slider__arrow--prev" aria-label="Anterior" onClick={props.goToPrevSlide}>
      <FontAwesomeIcon icon={faChevronLeft} />
    </button>
  );
};

export default LeftArrow;
