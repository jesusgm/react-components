import { useEffect, useState, type ReactNode } from "react";
import SimpleSlide from "./components/slides/simple";

import "./styles.css";

export interface PresenterSlide {
  title: ReactNode;
  description?: ReactNode;
  /** Background color (any CSS color, tokens included) */
  bgColor?: string;
  /** Text color */
  color?: string;
}

export interface PresenterProps {
  /** Slides, in order */
  slides: PresenterSlide[];
  /** Height of the presenter (CSS length or px) */
  height?: string | number;
}

const PREV_KEY = "ArrowLeft";
const NEXT_KEY = "ArrowRight";

function Presenter({ slides, height = "100vh" }: PresenterProps) {
  const [currentPos, setCurrentPos] = useState(0);

  const next = () => {
    setCurrentPos(currentPos < slides.length - 1 ? currentPos + 1 : currentPos);
  };
  const prev = () => {
    setCurrentPos(currentPos > 0 ? currentPos - 1 : currentPos);
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === NEXT_KEY) {
        next();
      } else if (event.key === PREV_KEY) {
        prev();
      }
    };
    document.addEventListener("keydown", handleKeyPress, false);
    return () => {
      document.removeEventListener("keydown", handleKeyPress, false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPos, slides.length]);

  return (
    <div className="ds-presenter" style={{ height }}>
      <button type="button" className="ds-presenter__changer ds-presenter__changer--prev" aria-label="Anterior" onClick={() => prev()} />
      {slides.map((slide, index) => (
        <SimpleSlide
          key={index}
          active={index === currentPos}
          viewed={index < currentPos}
          pending={index > currentPos}
          bgColor={slide.bgColor}
          color={slide.color}
        >
          <h1>{slide.title}</h1>
          <p>{slide.description}</p>
        </SimpleSlide>
      ))}
      <button type="button" className="ds-presenter__changer ds-presenter__changer--next" aria-label="Siguiente" onClick={() => next()} />
      <div className="ds-presenter__progress">
        {currentPos + 1} / {slides.length}
      </div>
    </div>
  );
}

export default Presenter;
