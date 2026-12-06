import Slider from "./index";

// Demo images: only used by the story, not shipped with the library.
const imageModules = import.meta.glob<string>("./story-images/*.{png,jpg,jpeg,svg}", {
  eager: true,
  import: "default",
});
const images = Object.keys(imageModules)
  .sort()
  .map((key) => imageModules[key]);

export default {
  title: "Organisms/Slider",
  component: Slider,
};

export const Slideshow = () => (
  <div>
    <h3>Image slider</h3>
    <p>Image slider: it receives the URLs through the <code>images</code> prop.</p>
    <Slider images={images} arrows dots autoSlideSeconds={5} height={250} />
  </div>
);
