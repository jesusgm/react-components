import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";

interface LeftArrowProps {
  goToPrevSlide: () => void;
}

const LeftArrow = ({ goToPrevSlide }: LeftArrowProps) => (
  <button type="button" className="ds-slider__arrow ds-slider__arrow--prev" aria-label="Anterior" onClick={goToPrevSlide}>
    <FontAwesomeIcon icon={faChevronLeft} />
  </button>
);

export default LeftArrow;
