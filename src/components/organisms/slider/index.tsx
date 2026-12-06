import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import Button from "../../atoms/button";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

/** An image URL, or an object with the URL and its alternative text */
export type SliderImage = string | { src: string; alt?: string };

export interface SliderLabels {
  /** Accessible name of the carousel. Default "Image carousel" */
  carousel?: string;
  /** Default "Previous slide" */
  previous?: string;
  /** Default "Next slide" */
  next?: string;
  /** Default "Pause slideshow" */
  pause?: string;
  /** Default "Start slideshow" */
  play?: string;
  /** Name of each dot. Default `Go to slide N` */
  goTo?: (slide: number) => string;
  /** Name of each slide. Default `N of M` */
  slide?: (slide: number, total: number) => string;
}

export interface SliderProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Images, in order: URLs or `{ src, alt }` objects */
  images: SliderImage[];
  /** Advance automatically every N seconds. Pauses on hover, on focus and with the pause button */
  autoSlideSeconds?: number;
  /** Show previous and next arrows */
  arrows?: boolean;
  /** Show navigation dots */
  dots?: boolean;
  /** Slider height: a number (px) or any CSS length */
  height?: number | string;
  /** Wrap around from the last slide to the first one and back */
  loop?: boolean;
  /** Current slide (0-based), when controlled */
  index?: number;
  /** Initial slide (0-based), when uncontrolled */
  defaultIndex?: number;
  /** Called with the new slide index */
  onChange?: (index: number) => void;
  /** Override the built-in texts */
  labels?: SliderLabels;
}

const defaultLabels: Required<SliderLabels> = {
  carousel: "Image carousel",
  previous: "Previous slide",
  next: "Next slide",
  pause: "Pause slideshow",
  play: "Start slideshow",
  goTo: (slide) => `Go to slide ${slide}`,
  slide: (slide, total) => `${slide} of ${total}`,
};

/** Minimum horizontal drag (px) that counts as a swipe */
const SWIPE_THRESHOLD = 40;

const Chevron = ({ direction }: { direction: "left" | "right" }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
    <path
      d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlayPause = ({ playing }: { playing: boolean }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
    {playing ? (
      <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" />
    ) : (
      <path d="M8 5v14l11-7z" fill="currentColor" />
    )}
  </svg>
);

const toImage = (image: SliderImage) => (typeof image === "string" ? { src: image, alt: "" } : { alt: "", ...image });

/** Image carousel following the WAI-ARIA carousel pattern. */
function Slider({
  images,
  autoSlideSeconds,
  arrows = false,
  dots = false,
  height = 350,
  loop = true,
  index,
  defaultIndex = 0,
  onChange,
  labels,
  className,
  style,
  onKeyDown,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: SliderProps) {
  const text = { ...defaultLabels, ...labels };
  const total = images.length;
  const [current, setCurrent] = useControllableState(index, defaultIndex, onChange);
  const active = total > 0 ? Math.min(Math.max(current, 0), total - 1) : 0;

  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const autoplay = Boolean(autoSlideSeconds) && total > 1;
  const rotating = autoplay && !paused && !hovered && !focused;

  const trackId = useId();
  const pointerStart = useRef<number | null>(null);

  const goTo = useCallback(
    (next: number) => {
      if (total === 0) return;
      const target = loop ? (next + total) % total : Math.min(Math.max(next, 0), total - 1);
      setCurrent(target);
    },
    [loop, total, setCurrent]
  );

  const canPrev = loop || active > 0;
  const canNext = loop || active < total - 1;

  // Auto-rotation: restarts whenever the slide changes, so manual navigation resets the timer.
  useEffect(() => {
    if (!rotating) return;
    const timer = setTimeout(() => goTo(active + 1), (autoSlideSeconds ?? 0) * 1000);
    return () => clearTimeout(timer);
  }, [rotating, active, autoSlideSeconds, goTo]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => goTo(active - 1),
      ArrowRight: () => goTo(active + 1),
      Home: () => goTo(0),
      End: () => goTo(total - 1),
    };
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStart.current = event.clientX;
  };
  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerStart.current === null) return;
    const delta = event.clientX - pointerStart.current;
    pointerStart.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    goTo(delta < 0 ? active + 1 : active - 1);
  };

  return (
    <section
      className={cx("ds-slider", className)}
      style={{ height: typeof height === "number" ? `${height}px` : height, ...style }}
      aria-roledescription="carousel"
      aria-label={text.carousel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
        onBlur?.(event);
      }}
      {...rest}
    >
      <div
        id={trackId}
        className="ds-slider__viewport"
        aria-live={rotating ? "off" : "polite"}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (pointerStart.current = null)}
      >
        <div className="ds-slider__track" style={{ transform: `translateX(-${active * 100}%)` }}>
          {images.map((image, i) => {
            const { src, alt } = toImage(image);
            return (
              <div
                key={`${src}-${i}`}
                className="ds-slider__slide"
                role="group"
                aria-roledescription="slide"
                aria-label={text.slide(i + 1, total)}
                aria-hidden={i === active ? undefined : true}
              >
                <img className="ds-slider__image" src={src} alt={alt} draggable={false} />
              </div>
            );
          })}
        </div>
      </div>

      {(arrows || autoplay) && total > 1 && (
        <div className="ds-slider__controls">
          {autoplay && (
            <Button
              className="ds-slider__control ds-slider__control--play"
              size="sm"
              iconOnly
              aria-label={paused ? text.play : text.pause}
              onClick={() => setPaused((p) => !p)}
            >
              <PlayPause playing={!paused} />
            </Button>
          )}
          {arrows && (
            <>
              <Button
                className="ds-slider__control ds-slider__control--prev"
                iconOnly
                aria-label={text.previous}
                aria-controls={trackId}
                disabled={!canPrev}
                onClick={() => goTo(active - 1)}
              >
                <Chevron direction="left" />
              </Button>
              <Button
                className="ds-slider__control ds-slider__control--next"
                iconOnly
                aria-label={text.next}
                aria-controls={trackId}
                disabled={!canNext}
                onClick={() => goTo(active + 1)}
              >
                <Chevron direction="right" />
              </Button>
            </>
          )}
        </div>
      )}

      {dots && total > 1 && (
        <div className="ds-slider__dots">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              className={cx("ds-slider__dot", i === active && "ds-slider__dot--active")}
              aria-label={text.goTo(i + 1)}
              aria-current={i === active ? "true" : undefined}
              aria-controls={trackId}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default Slider;
