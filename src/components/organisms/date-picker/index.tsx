import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import TextInput, { type TextInputSize } from "../../atoms/text-input";
import { useClickOutside, useControllableState } from "../../hooks";
import { mergeRefs, useFloatingPosition } from "../../molecules/popover/positioning";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";
import Calendar from "./calendar";
import { formatDate, isOutOfRange, isSameDay, parseDate, type WeekStart } from "./date-utils";
import "./styles.css";

export { default as Calendar } from "./calendar";
export type { CalendarProps, WeekStart } from "./calendar";

export interface DatePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "min" | "max"> {
  /** Selected date (controlled). `null` for empty */
  value?: Date | null;
  /** Initially selected date (uncontrolled) */
  defaultValue?: Date | null;
  /** Called when the date changes (picked, typed or cleared) */
  onChange?: (date: Date | null) => void;
  /** Whether the calendar popover is open (controlled) */
  open?: boolean;
  /** Initial open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Called when the calendar popover opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** Earliest selectable date */
  min?: Date | null;
  /** Latest selectable date */
  max?: Date | null;
  /** Return `true` to disable a specific date */
  isDateDisabled?: (date: Date) => boolean;
  /** BCP 47 locale for formatting, parsing and calendar labels */
  locale?: string;
  /** First day of the week: 0 = Sunday … 6 = Saturday */
  weekStartsOn?: WeekStart;
  /** Turns a date into the text shown in the input. Default: numeric date in `locale` */
  format?: (date: Date, locale: string) => string;
  /** Turns typed text into a date (or `null` if invalid). Default: ISO `yyyy-mm-dd`, then numeric date in `locale` */
  parse?: (text: string, locale: string) => Date | null;
  /** Show a button that clears the date */
  clearable?: boolean;
  /** Height and padding, from the control-size tokens */
  size?: TextInputSize;
  /** Marks the value as invalid */
  invalid?: boolean;
  /** Stretch to the container width */
  fullWidth?: boolean;
  /** Class name applied to the root wrapper */
  className?: string;
  /** Accessible label of the calendar button (and of the calendar dialog) */
  chooseDateLabel?: string;
  /** Accessible label of the clear button */
  clearLabel?: string;
  /** Accessible label of the previous-month button */
  previousMonthLabel?: string;
  /** Accessible label of the next-month button */
  nextMonthLabel?: string;
}

/** Date input with a calendar popover. Typed text is parsed on blur or Enter. */
const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  {
    value: valueProp,
    defaultValue = null,
    onChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    min,
    max,
    isDateDisabled,
    locale = "en-US",
    weekStartsOn = 1,
    format = formatDate,
    parse = parseDate,
    clearable = false,
    size = "md",
    invalid = false,
    fullWidth = false,
    disabled,
    className,
    chooseDateLabel = "Choose date",
    clearLabel = "Clear date",
    previousMonthLabel,
    nextMonthLabel,
    onBlur,
    onKeyDown,
    ...rest
  },
  ref
) {
  const [value, setValue] = useControllableState<Date | null>(valueProp, defaultValue, onChange);
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const formatted = value ? format(value, locale) : "";
  const [text, setText] = useState(formatted);
  const dialogId = useId();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const isOpen = open && !disabled;
  const position = useFloatingPosition(wrapperRef, popup, isOpen, "bottom-start", 4);
  const inputCallbackRef = useMemo(() => mergeRefs<HTMLInputElement>(inputRef, ref), [ref]);

  useEffect(() => setText(formatted), [formatted]);

  useClickOutside([wrapperRef, popupRef], () => setOpen(false), isOpen);

  const popupCallbackRef = useCallback((node: HTMLDivElement | null) => {
    popupRef.current = node;
    setPopup(node);
  }, []);

  const isDisabled = (date: Date) => isOutOfRange(date, min, max) || Boolean(isDateDisabled?.(date));

  const commitText = () => {
    const trimmed = text.trim();
    if (trimmed === "") {
      setValue(null);
      setText("");
      return;
    }
    const parsed = parse(trimmed, locale);
    if (parsed && !isDisabled(parsed)) {
      if (!isSameDay(parsed, value)) setValue(parsed);
      setText(format(parsed, locale));
    } else {
      setText(formatted);
    }
  };

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  const onPopupKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={cx("ds-date-picker", fullWidth && "ds-date-picker--full", className)}
    >
      <TextInput
        {...rest}
        ref={inputCallbackRef}
        size={size}
        invalid={invalid}
        disabled={disabled}
        fullWidth={fullWidth}
        className="ds-date-picker__input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={(event) => {
          commitText();
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === "Enter") commitText();
          else if (event.key === "ArrowDown" && event.altKey) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      />
      {clearable && value && !disabled && (
        <button
          type="button"
          className={cx("ds-date-picker__button", `ds-date-picker__button--${size}`)}
          aria-label={clearLabel}
          onClick={() => {
            setValue(null);
            setText("");
            inputRef.current?.focus();
          }}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      )}
      <button
        ref={buttonRef}
        type="button"
        className={cx("ds-date-picker__button", `ds-date-picker__button--${size}`)}
        aria-label={chooseDateLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
          <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      </button>
      {isOpen && (
        <Portal>
          <div
            ref={popupCallbackRef}
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-label={chooseDateLabel}
            className="ds-date-picker__popup"
            onKeyDown={onPopupKeyDown}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              // Not `visibility: hidden`: the calendar focuses its grid on mount, before the first measurement.
              opacity: position ? undefined : 0,
            }}
          >
            <Calendar
              autoFocus
              value={value}
              onChange={(date) => {
                setValue(date);
                close(true);
              }}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              locale={locale}
              weekStartsOn={weekStartsOn}
              previousMonthLabel={previousMonthLabel}
              nextMonthLabel={nextMonthLabel}
            />
          </div>
        </Portal>
      )}
    </div>
  );
});

export default DatePicker;
