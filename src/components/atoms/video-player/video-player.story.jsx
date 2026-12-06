import React from "react";
import VideoPlayer from "./index";

export default { title: "Atoms/Video Player" };

export const YouTube = () => (
  <div>
    <h3>YouTube</h3>
    <VideoPlayer src="https://www.youtube.com/embed/sOnqjkJTMaA" />
  </div>
);

export const Vimeo = () => (
  <div>
    <h3>Vimeo</h3>
    <VideoPlayer src="https://vimeo.com/155035278" />
  </div>
);
