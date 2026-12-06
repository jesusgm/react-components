import { useEffect, useState } from "react";
import PropTypes from "prop-types";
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

/** Tags take their color from the semantic palette, so they follow the theme. */
const TAG_COLORS = [
  "var(--color-primary-text)",
  "var(--color-success-text)",
  "var(--color-warning-text)",
  "var(--color-danger-text)",
  "var(--color-info-text)",
  "var(--color-text-muted)",
];

const randomColor = () => TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)];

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
    <div className="ds-tag-cloud">
      <div className="ds-tag-cloud__inner">
        {items.map((tag) => (
          <span
            key={tag.id}
            className="ds-tag-cloud__tag"
            style={{
              fontSize: `calc(var(--font-size-sm) + ${Math.round(tag.percentage / 5)}px)`,
              color: tag.color,
              fontStyle: tag.italic ? "italic" : "normal",
              fontWeight: tag.bold ? "var(--font-weight-bold)" : "var(--font-weight-regular)",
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
