import React, { useState, useEffect } from "react";
import "./font-awesome/css/all.min.css";
import "./line-awesome/css/line-awesome.min.css";

function Icon({
  font = "fa",
  name,
  brand = false,
  spin = false,
  size = "",
  pulse = false,
  className = "",
}) {
  const [icon, setIcon] = useState("");

  useEffect(() => {
    if (font !== "bootstrap") return;
    let cancelled = false;
    import(`./bootstrap-icons/${name}.svg`).then((importedIcon) => {
      if (!cancelled) setIcon(importedIcon.default);
    });
    return () => {
      cancelled = true;
    };
  }, [font, name]);

  if (font === "bootstrap") {
    return (
      <span className="icon bootstrap">
        {icon ? <img src={icon} alt={name} /> : null}
      </span>
    );
  }
  return (
    <span
      className={`icon ${spin ? "fa-spin" : ""} ${pulse ? "fa-pulse" : ""} ${
        brand ? "fab" : "fa"
      } ${size ? `fa-${size}` : ""} ${font}-${name} ${className}`}
    />
  );
}

export default Icon;
