import { useId } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "../../utils/cx";
import "./styles.css";

export type ProgressBarVariant = "primary" | "success" | "warning" | "danger";
export type ProgressBarSize = "sm" | "md";

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Current value, between 0 and `max` */
  value?: number;
  /** Maximum value */
  max?: number;
  /** Unknown progress: animated bar without `aria-valuenow` */
  indeterminate?: boolean;
  /** Fill color */
  variant?: ProgressBarVariant;
  /** Bar thickness */
  size?: ProgressBarSize;
  /** Accessible name of the progress bar (also shown above it with `showLabel`) */
  label?: string;
  /** Show `label` visibly above the bar */
  showLabel?: boolean;
  /** Show the percentage next to the label */
  showValue?: boolean;
}

function ProgressBar({
  value = 0,
  max = 100,
  indeterminate = false,
  variant = "primary",
  size = "md",
  label,
  showLabel = false,
  showValue = false,
  className,
  ...rest
}: ProgressBarProps) {
  const labelId = useId();
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);
  const visibleLabel = showLabel && Boolean(label);
  const showHeader = visibleLabel || (showValue && !indeterminate);

  return (
    <div className={cx("ds-progress", `ds-progress--${variant}`, `ds-progress--${size}`, className)}>
      {showHeader && (
        <div className="ds-progress__header">
          {visibleLabel && (
            <span id={labelId} className="ds-progress__label">
              {label}
            </span>
          )}
          {showValue && !indeterminate && (
            <span className="ds-progress__value" aria-hidden="true">
              {percent}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={visibleLabel ? undefined : label}
        aria-labelledby={visibleLabel ? labelId : undefined}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuetext={indeterminate ? undefined : `${percent}%`}
        className={cx("ds-progress__track", indeterminate && "ds-progress__track--indeterminate")}
        {...rest}
      >
        <div
          className="ds-progress__fill"
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
