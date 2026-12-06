import Dot from "../dot";

interface DotsProps {
  images: string[];
  activeIndex: number;
  goToSlide: (index: number) => void;
}

const Dots = ({ images, activeIndex, goToSlide }: DotsProps) => (
  <div className="ds-slider__dots">
    {images.map((_image, index) => (
      <Dot key={index} onClick={() => goToSlide(index)} active={index === activeIndex} />
    ))}
  </div>
);

export default Dots;
