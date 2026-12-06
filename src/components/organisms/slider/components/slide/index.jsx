import React from "react";

const Slide = ({ image, height }) => {
  const styles = {
    backgroundImage: `url(${image})`,
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "50% 60%",
    height: `${height}px`
  };

  return <div className="ds-slider__slide" style={styles} />;
};

export default Slide;
