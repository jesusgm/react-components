import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";

interface RightArrowProps {
  goToNextSlide: () => void;
}

const RightArrow = ({ goToNextSlide }: RightArrowProps) => (
  <button type="button" className="ds-slider__arrow ds-slider__arrow--next" aria-label="Siguiente" onClick={goToNextSlide}>
    <FontAwesomeIcon icon={faChevronRight} />
  </button>
);

export default RightArrow;
