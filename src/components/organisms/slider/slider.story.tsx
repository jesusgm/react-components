import { useState } from "react";
import Slider from "./index";

// Demo images: only used by the story, not shipped with the library.
const imageModules = import.meta.glob<string>("./story-images/*.{png,jpg,jpeg,svg}", {
  eager: true,
  import: "default",
});
const images = Object.keys(imageModules)
  .sort()
  .map((key) => ({
    src: imageModules[key],
    alt: key.replace(/^.*\/|\.\w+$/g, "").replace(/-/g, " "),
  }));

export default {
  title: "Organisms/Slider",
  component: Slider,
  args: { images, arrows: true, dots: true, height: 320, loop: true },
};

export const Playground = {};

export const Autoplay = { args: { autoSlideSeconds: 4 } };

export const WithoutLoop = { args: { loop: false } };

export const DotsOnly = { args: { arrows: false } };

export const Controlled = () => {
  const [index, setIndex] = useState(2);
  return (
    <div>
      <Slider images={images} arrows dots height={280} index={index} onChange={setIndex} />
      <p>
        Slide {index + 1} of {images.length}
      </p>
    </div>
  );
};
