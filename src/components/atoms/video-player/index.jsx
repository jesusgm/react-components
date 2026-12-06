import React from "react";
import "./styles.css";

function VideoPlayer(props) {
  return (
    <div className={`ds-video ${props.className || ""}`}>
      <iframe
        src={props.src}
        title={props.title || "Video"}
        frameBorder="0"
        allowFullScreen="allowfullscreen"
      ></iframe>
    </div>
  );
}

export default VideoPlayer;
