import Presenter from "./index";

import slides from "./slides.json";

export default {
  title: "Organisms/Presenter",
};

export const Slideshow = () => (
  <div>
    <h3>Presenter</h3>
    <p>Slide presentation with a 3D effect. Use the arrow keys or click on the sides.</p>
    <Presenter slides={slides} height="400px" />
  </div>
);
