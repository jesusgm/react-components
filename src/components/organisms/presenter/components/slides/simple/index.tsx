import type { ReactNode } from "react";
import "./styles.css";

export interface SimpleSlideProps {
  active?: boolean;
  viewed?: boolean;
  pending?: boolean;
  /** Background color (any CSS color, tokens included) */
  bgColor?: string;
  /** Text color */
  color?: string;
  children?: ReactNode;
}

function SimpleSlide({ active, children, bgColor, color, viewed, pending }: SimpleSlideProps) {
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
