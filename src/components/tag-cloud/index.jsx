import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import randomColor from "randomcolor";
import "./styles.css";

const propTypes = {
  /** Array of tags.
   * One tag must be have this structure:
   *  {
   *    id: number,
   *    name: string,
   *    percentage: number between 0 and 100
   *  }
   */
  tags: PropTypes.arrayOf(PropTypes.object),
};

const shuffle = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const layout = (tags) =>
  shuffle(tags).map((tag) => ({
    ...tag,
    color: randomColor(),
    italic: Math.random() > 0.8,
    bold: tag.percentage > 90 && Math.random() < 0.5,
    rotate: Math.random() > 0.9 ? -90 : 0,
  }));

function MyTagCloud({ tags = [] }) {
  const [items, setItems] = useState(() => layout(tags));

  useEffect(() => {
    setItems(layout(tags));
    const interval = setInterval(() => setItems(layout(tags)), 5000);
    return () => clearInterval(interval);
  }, [tags]);

  return (
    <div className="tag-cloud-container">
      <div className="tag-cloud">
        {items.map((tag) => (
          <span
            key={tag.id}
            className="tag-cloud__tag"
            style={{
              fontSize: Math.max(13, tag.percentage / 2),
              color: tag.color,
              fontStyle: tag.italic ? "italic" : "normal",
              fontWeight: tag.bold ? "bold" : "normal",
              transform: `rotate(${tag.rotate}deg)`,
            }}
          >
            {tag.name}
          </span>
        ))}
      </div>
    </div>
  );
}

MyTagCloud.propTypes = propTypes;

export default MyTagCloud;
