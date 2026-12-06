import { useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export type RatingSize = "sm" | "md" | "lg";

export interface RatingProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Current rating (controlled). 0 means no rating */
  value?: number;
  /** Initial rating (uncontrolled) */
  defaultValue?: number;
  /** Called with the new rating (0 when cleared) */
  onChange?: (value: number) => void;
  /** Number of stars */
  max?: number;
  /** Allow half-star values */
  allowHalf?: boolean;
  /** Display only: rendered as an image with an accessible description */
  readOnly?: boolean;
  /** Disables interaction and removes the stars from the tab order */
  disabled?: boolean;
  /** Clicking the selected star again clears the rating */
  clearable?: boolean;
  /** Star size, from the icon-size tokens */
  size?: RatingSize;
  /** Marks the rating as invalid (sets `aria-invalid` on the group) */
  invalid?: boolean;
  /** Accessible name of the group (e.g. "Hotel rating") */
  label?: string;
  /** Accessible label of each option. Default `(n) => n + " stars"` ("1 star" for one) */
  getStarLabel?: (value: number) => string;
  /** Accessible label in read-only mode. Default `(v, max) => "Rated " + v + " out of " + max` */
  getReadOnlyLabel?: (value: number, max: number) => string;
}

const defaultStarLabel = (n: number) => `${n} ${n === 1 ? "star" : "stars"}`;
const defaultReadOnlyLabel = (value: number, max: number) => `Rated ${value} out of ${max}`;

const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z"
      fill="currentColor"
    />
  </svg>
);

/** Star rating: an accessible radio group when interactive, an image when read-only. */
function Rating({
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  allowHalf = false,
  readOnly = false,
  disabled = false,
  clearable = true,
  invalid = false,
  size = "md",
  label,
  getStarLabel = defaultStarLabel,
  getReadOnlyLabel = defaultReadOnlyLabel,
  className,
  onKeyDown,
  ...rest
}: RatingProps) {
  const [current, setCurrent] = useControllableState<number>(value, defaultValue, onChange);
  const [hover, setHover] = useState<number | null>(null);
  const refs = useRef<Map<number, HTMLSpanElement | null>>(new Map());
  const step = allowHalf ? 0.5 : 1;
  const shown = hover ?? current;
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  const fillOf = (star: number) => (shown >= star ? "full" : shown >= star - 0.5 ? "half" : "empty");

  const renderStar = (star: number) => (
    <span className="ds-rating__star" data-fill={fillOf(star)}>
      <span className="ds-rating__empty">
        <Star />
      </span>
      <span className="ds-rating__filled">
        <Star />
      </span>
    </span>
  );

  const classes = cx(
    "ds-rating",
    `ds-rating--${size}`,
    readOnly && "ds-rating--readonly",
    invalid && "ds-rating--invalid",
    disabled && "ds-rating--disabled",
    className
  );

  if (readOnly) {
    return (
      <div role="img" aria-label={getReadOnlyLabel(current, max)} className={classes} {...rest}>
        {stars.map((star) => (
          <span key={star} className="ds-rating__item">
            {renderStar(star)}
          </span>
        ))}
      </div>
    );
  }

  const choose = (next: number) => {
    if (disabled) return;
    setCurrent(clearable && next === current ? 0 : next);
  };

  const moveTo = (next: number) => {
    const clamped = Math.min(max, Math.max(step, next));
    refs.current.get(clamped)?.focus();
    setCurrent(clamped);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        moveTo(current + step);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        moveTo(current - step);
        break;
      case "Home":
        moveTo(step);
        break;
      case "End":
        moveTo(max);
        break;
      case " ":
      case "Enter": {
        const focused = [...refs.current.entries()].find(([, el]) => el === document.activeElement);
        if (focused) choose(focused[0]);
        break;
      }
      default:
        return;
    }
    event.preventDefault();
  };

  // Roving tabindex: the checked option, or the first one when no option matches (no rating, off-grid value).
  const isOption = current > 0 && current <= max && Number.isInteger(current / step);
  const tabbable = isOption ? current : step;

  const option = (optionValue: number, half?: "left" | "right") => (
    <span
      key={optionValue}
      ref={(el) => {
        refs.current.set(optionValue, el);
      }}
      role="radio"
      aria-checked={optionValue === current}
      aria-label={getStarLabel(optionValue)}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? undefined : optionValue === tabbable ? 0 : -1}
      className={cx("ds-rating__option", half && `ds-rating__option--${half}`)}
      onClick={() => choose(optionValue)}
      onMouseEnter={() => !disabled && setHover(optionValue)}
    />
  );

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined}
      className={classes}
      onKeyDown={handleKeyDown}
      onMouseLeave={() => setHover(null)}
      {...rest}
    >
      {stars.map((star) => (
        <span key={star} className="ds-rating__item">
          {renderStar(star)}
          {allowHalf ? (
            <>
              {option(star - 0.5, "left")}
              {option(star, "right")}
            </>
          ) : (
            option(star)
          )}
        </span>
      ))}
    </div>
  );
}

export default Rating;
