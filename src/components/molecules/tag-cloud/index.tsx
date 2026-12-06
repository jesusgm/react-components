import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./styles.css";

export interface Tag {
  id: string | number;
  name: string;
  /** Relevance from 0 to 100: bigger font (and maybe bold above 90) */
  percentage: number;
}

export interface TagCloudProps {
  /** Tags to show */
  tags?: Tag[];
  /** Seconds between re-shuffles (0 disables the animation) */
  interval?: number;
  /** Height of the cloud area (any CSS length) */
  height?: string;
}

interface StyledTag extends Tag {
  color: string;
  italic: boolean;
  bold: boolean;
  rotate: number;
}

interface Size {
  id: Tag["id"];
  w: number;
  h: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Positions = Record<Tag["id"], { x: number; y: number }>;

/** Tags take their color from the semantic palette, so they follow the theme. */
const TAG_COLORS = [
  "var(--color-primary-text)",
  "var(--color-success-text)",
  "var(--color-warning-text)",
  "var(--color-danger-text)",
  "var(--color-info-text)",
  "var(--color-text-muted)",
];

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** Random visual attributes for each tag (new on every shuffle). */
const randomStyles = (tags: Tag[]): StyledTag[] =>
  tags.map((tag) => ({
    ...tag,
    color: pick(TAG_COLORS),
    italic: Math.random() > 0.8,
    bold: tag.percentage > 90 && Math.random() < 0.5,
    rotate: Math.random() > 0.85 ? -90 : 0,
  }));

const GAP = 6; // px between tags (collision padding)

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w + GAP && a.x + a.w + GAP > b.x && a.y < b.y + b.h + GAP && a.y + a.h + GAP > b.y;

/**
 * Places every tag on an Archimedean spiral starting at the center, moving outwards
 * until it no longer collides with the tags already placed. Biggest tags go first.
 * Returns { [id]: { x, y } } with the CENTER of each tag relative to the container center.
 */
function computeLayout(sizes: Size[], width: number, height: number): Positions {
  const placed: Rect[] = [];
  const positions: Positions = {};
  const order = [...sizes].sort((a, b) => b.w * b.h - a.w * a.h);
  const startAngle = Math.random() * Math.PI * 2;
  const direction = Math.random() > 0.5 ? 1 : -1;
  const ratio = width / Math.max(height, 1); // ellipse following the container shape

  order.forEach(({ id, w, h }) => {
    let rect: Rect | null = null;
    for (let i = 0; i < 4000; i++) {
      const t = i * 0.1;
      const r = 2 * t;
      const cx = r * Math.cos(startAngle + direction * t) * ratio;
      const cy = r * Math.sin(startAngle + direction * t);
      const candidate = { x: cx - w / 2, y: cy - h / 2, w, h };
      if (!placed.some((p) => overlaps(candidate, p))) {
        rect = candidate;
        break;
      }
    }
    if (!rect) rect = { x: -w / 2, y: -h / 2, w, h };
    placed.push(rect);
    positions[id] = { x: rect.x + w / 2, y: rect.y + h / 2 };
  });

  return positions;
}

function TagCloud({ tags = [], interval = 5, height = "300px" }: TagCloudProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<Record<Tag["id"], HTMLSpanElement | null>>({});
  const [items, setItems] = useState(() => randomStyles(tags));
  const [positions, setPositions] = useState<Positions>({});

  // Stable dependency: only re-run when the tag set really changes (not on every new array literal).
  const tagsKey = tags.map((t) => `${t.id}:${t.name}:${t.percentage}`).join("|");

  useEffect(() => {
    setItems(randomStyles(tags));
    if (!interval) return undefined;
    const timer = setInterval(() => setItems(randomStyles(tags)), interval * 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tagsKey, interval]);

  // After styles change (font weight/rotation alter the size), measure and lay out.
  useLayoutEffect(() => {
    const layout = () => {
      const container = containerRef.current;
      if (!container) return;
      const sizes: Size[] = items.map((item) => {
        const el = tagRefs.current[item.id];
        const w = el ? el.offsetWidth : 0;
        const h = el ? el.offsetHeight : 0;
        return item.rotate ? { id: item.id, w: h, h: w } : { id: item.id, w, h };
      });
      setPositions(computeLayout(sizes, container.clientWidth, container.clientHeight));
    };

    layout();

    if (typeof ResizeObserver === "undefined" || !containerRef.current) return undefined;
    const observer = new ResizeObserver(layout);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="ds-tag-cloud" ref={containerRef} style={{ height }}>
      {items.map((tag) => {
        const pos = positions[tag.id];
        return (
          <span
            key={tag.id}
            ref={(el) => {
              tagRefs.current[tag.id] = el;
            }}
            className="ds-tag-cloud__tag"
            style={{
              fontSize: `calc(var(--font-size-sm) + ${Math.round(tag.percentage / 5)}px)`,
              color: tag.color,
              fontStyle: tag.italic ? "italic" : "normal",
              fontWeight: tag.bold ? "var(--font-weight-bold)" : "var(--font-weight-regular)",
              opacity: pos ? 1 : 0,
              transform: pos
                ? `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) rotate(${tag.rotate}deg)`
                : "translate(-50%, -50%)",
            }}
          >
            {tag.name}
          </span>
        );
      })}
    </div>
  );
}

export default TagCloud;
