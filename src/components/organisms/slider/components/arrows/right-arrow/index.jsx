import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";

const RightArrow = props => {
  return (
    <button type="button" className="ds-slider__arrow ds-slider__arrow--next" aria-label="Siguiente" onClick={props.goToNextSlide}>
      <FontAwesomeIcon icon={faChevronRight} />
    </button>
  );
};

export default RightArrow;
