import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Button from "../../atoms/button";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import {
  addDays,
  addMonths,
  addYears,
  clampDate,
  endOfWeek,
  getMonthGrid,
  getWeekdays,
  isOutOfRange,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toISODate,
  type WeekStart,
} from "./date-utils";
import "./styles.css";

export type { WeekStart } from "./date-utils";

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Selected date (controlled). `null` for no selection */
  value?: Date | null;
  /** Initially selected date (uncontrolled) */
  defaultValue?: Date | null;
  /** Called with the date the user picks */
  onChange?: (date: Date) => void;
  /** Earliest selectable date */
  min?: Date | null;
  /** Latest selectable date */
  max?: Date | null;
  /** Return `true` to disable a specific date (it stays keyboard navigable) */
  isDateDisabled?: (date: Date) => boolean;
  /** BCP 47 locale used for month, weekday and date labels */
  locale?: string;
  /** First day of the week: 0 = Sunday … 6 = Saturday */
  weekStartsOn?: WeekStart;
  /** Accessible label of the previous-month button */
  previousMonthLabel?: string;
  /** Accessible label of the next-month button */
  nextMonthLabel?: string;
  /** Move focus to the active day when the calendar mounts */
  autoFocus?: boolean;
}

function Calendar({
  value: valueProp,
  defaultValue = null,
  onChange,
  min,
  max,
  isDateDisabled,
  locale = "en-US",
  weekStartsOn = 1,
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
  autoFocus = false,
  className,
  ...rest
}: CalendarProps) {
  const [value, setValue] = useControllableState<Date | null>(
    valueProp,
    defaultValue,
    onChange as ((date: Date | null) => void) | undefined
  );
  const [focusedDate, setFocusedDate] = useState<Date>(() => clampDate(startOfDay(value ?? new Date()), min, max));
  const gridRef = useRef<HTMLTableElement | null>(null);
  const shouldFocus = useRef(autoFocus);
  const headingId = useId();
  const today = startOfDay(new Date());

  // Follow external value changes.
  const valueTime = value ? startOfDay(value).getTime() : null;
  useEffect(() => {
    if (valueTime !== null) setFocusedDate(new Date(valueTime));
  }, [valueTime]);

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${toISODate(focusedDate)}"]`)?.focus();
  }, [focusedDate]);

  const weeks = useMemo(
    () => getMonthGrid(focusedDate.getFullYear(), focusedDate.getMonth(), weekStartsOn),
    [focusedDate, weekStartsOn]
  );
  const shortDays = useMemo(() => getWeekdays(locale, weekStartsOn, "short"), [locale, weekStartsOn]);
  const longDays = useMemo(() => getWeekdays(locale, weekStartsOn, "long"), [locale, weekStartsOn]);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(focusedDate);
  const dayLabel = new Intl.DateTimeFormat(locale, { dateStyle: "full" });

  const isDisabled = (date: Date) => isOutOfRange(date, min, max) || Boolean(isDateDisabled?.(date));

  const moveFocus = (date: Date) => {
    shouldFocus.current = true;
    setFocusedDate(clampDate(date, min, max));
  };

  const select = (date: Date) => {
    if (isDisabled(date)) return;
    setFocusedDate(date);
    setValue(date);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLTableElement>) => {
    const d = focusedDate;
    let next: Date | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = addDays(d, -1);
        break;
      case "ArrowRight":
        next = addDays(d, 1);
        break;
      case "ArrowUp":
        next = addDays(d, -7);
        break;
      case "ArrowDown":
        next = addDays(d, 7);
        break;
      case "PageUp":
        next = event.shiftKey ? addYears(d, -1) : addMonths(d, -1);
        break;
      case "PageDown":
        next = event.shiftKey ? addYears(d, 1) : addMonths(d, 1);
        break;
      case "Home":
        next = startOfWeek(d, weekStartsOn);
        break;
      case "End":
        next = endOfWeek(d, weekStartsOn);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        select(d);
        return;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  };

  const prevMonth = addMonths(focusedDate, -1);
  const nextMonth = addMonths(focusedDate, 1);
  const prevDisabled = Boolean(min && startOfMonth(focusedDate).getTime() <= startOfDay(min).getTime());
  const nextDisabled = Boolean(max && startOfMonth(nextMonth).getTime() > startOfDay(max).getTime());

  return (
    <div className={cx("ds-calendar", className)} {...rest}>
      <div className="ds-calendar__header">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={previousMonthLabel}
          disabled={prevDisabled}
          onClick={() => setFocusedDate(clampDate(prevMonth, min, max))}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="ds-calendar__nav-icon">
            <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Button>
        <h2 id={headingId} className="ds-calendar__title" aria-live="polite">
          {monthLabel}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={nextMonthLabel}
          disabled={nextDisabled}
          onClick={() => setFocusedDate(clampDate(nextMonth, min, max))}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="ds-calendar__nav-icon">
            <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
      <table role="grid" aria-labelledby={headingId} className="ds-calendar__grid" ref={gridRef} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {shortDays.map((day, i) => (
              <th key={day + i} scope="col" abbr={longDays[i]} className="ds-calendar__weekday">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={toISODate(week[0])}>
              {week.map((date) => {
                const selected = isSameDay(date, value);
                const focused = isSameDay(date, focusedDate);
                const disabled = isDisabled(date);
                const outside = !isSameMonth(date, focusedDate);
                return (
                  <td
                    key={toISODate(date)}
                    role="gridcell"
                    data-date={toISODate(date)}
                    tabIndex={focused ? 0 : -1}
                    aria-selected={selected}
                    aria-disabled={disabled || undefined}
                    aria-current={isSameDay(date, today) ? "date" : undefined}
                    aria-label={dayLabel.format(date)}
                    className={cx(
                      "ds-calendar__day",
                      selected && "ds-calendar__day--selected",
                      outside && "ds-calendar__day--outside",
                      disabled && "ds-calendar__day--disabled"
                    )}
                    onClick={() => {
                      if (disabled) return;
                      moveFocus(date);
                      select(date);
                    }}
                  >
                    {date.getDate()}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Calendar;
