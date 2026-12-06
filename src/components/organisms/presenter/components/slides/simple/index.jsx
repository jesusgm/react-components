import React from "react";
import "./styles.css";

function SimpleSlide(props) {
  const { active, children, bgColor, color, viewed, pending } = props;

  const activeClass = active ? "ds-presenter__slide--active" : "";
  const viewedClass = viewed ? "ds-presenter__slide--viewed" : "";
  const pendingClass = pending ? "ds-presenter__slide--pending" : "";

  return (
    <div
      className={`ds-presenter__slide ds-presenter__slide--simple ${activeClass} ${viewedClass} ${pendingClass}`}
      style={{ backgroundColor: bgColor, color }}
    >
      {children}
    </div>
  );
}

export default SimpleSlide;
