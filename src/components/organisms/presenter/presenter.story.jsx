import React from "react";
import Presenter from "./index";

import slides from "./slides.json";

export default {
  title: "Organisms/Presenter",
};

export const Slideshow = () => (
  <div>
    <h3>Presenter</h3>
    <p>Presentación de slides con efecto 3D. Usa las flechas del teclado o haz clic en los laterales.</p>
    <Presenter slides={slides} height="400px" />
  </div>
);
