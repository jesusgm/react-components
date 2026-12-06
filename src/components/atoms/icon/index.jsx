import React, { useState, useEffect } from "react";
import "./font-awesome/css/all.min.css";
import "./line-awesome/css/line-awesome.min.css";
import "./styles.css";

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
      <span className={`ds-icon ds-icon--bootstrap ${size ? `ds-icon--${size}` : ""} ${className}`}>
        {icon ? <img src={icon} alt={name} /> : null}
      </span>
    );
  }
  return (
    <span
      className={`ds-icon ${spin ? "fa-spin" : ""} ${pulse ? "fa-pulse" : ""} ${
        brand ? "fab" : "fa"
      } ${size ? `fa-${size}` : ""} ${font}-${name} ${className}`}
    />
  );
}

export default Icon;
