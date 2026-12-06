interface SlideProps {
  image: string;
  height: number;
}

const Slide = ({ image, height }: SlideProps) => {
  const styles = {
    backgroundImage: `url(${image})`,
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "50% 60%",
    height: `${height}px`,
  };

  return <div className="ds-slider__slide" style={styles} />;
};

export default Slide;
