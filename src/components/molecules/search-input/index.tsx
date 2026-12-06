import { forwardRef, useCallback, useEffect, useRef } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import TextInput from "../../atoms/text-input";
import type { TextInputProps } from "../../atoms/text-input";
import Spinner from "../../atoms/spinner";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface SearchInputProps
  extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "type" | "startIcon" | "endIcon"> {
  /** Current text (controlled) */
  value?: string;
  /** Initial text (uncontrolled) */
  defaultValue?: string;
  /** Called with the new text on every change, including clearing */
  onChange?: (value: string) => void;
  /** Called with the text when the user presses Enter, and after `debounce` ms of inactivity when set */
  onSearch?: (value: string) => void;
  /** Called after the clear button or Escape empties the field */
  onClear?: () => void;
  /** When set, calls `onSearch` this many milliseconds after the user stops typing */
  debounce?: number;
  /** Shows a spinner while results load */
  loading?: boolean;
  /** Accessible label of the clear button. Default "Clear search" */
  clearLabel?: string;
  /** Accessible text of the loading spinner. Default "Searching" */
  loadingLabel?: string;
}

const SearchIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" width="1em" height="1em" aria-hidden="true" focusable="false">
    <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    value,
    defaultValue = "",
    onChange,
    onSearch,
    onClear,
    debounce,
    loading = false,
    clearLabel = "Clear search",
    loadingLabel = "Searching",
    size = "md",
    className,
    inputClassName,
    disabled,
    readOnly,
    onKeyDown,
    ...rest
  },
  forwardedRef
) {
  const [current, setCurrent] = useControllableState<string>(value, defaultValue, onChange);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;
  // Only user-driven changes (typing, clearing) start the debounce timer, not mount or prop updates.
  const userChangedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );

  useEffect(() => {
    if (debounce == null || !userChangedRef.current) return;
    userChangedRef.current = false;
    timerRef.current = setTimeout(() => onSearchRef.current?.(current), debounce);
    return () => clearTimeout(timerRef.current);
  }, [current, debounce]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    userChangedRef.current = true;
    setCurrent(event.target.value);
  };

  const clear = () => {
    userChangedRef.current = true;
    setCurrent("");
    onClear?.();
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Enter") {
      event.preventDefault();
      clearTimeout(timerRef.current);
      onSearchRef.current?.(current);
    } else if (event.key === "Escape" && current !== "" && !readOnly) {
      // Stop here so an enclosing dialog or popover does not close too.
      event.preventDefault();
      event.stopPropagation();
      clear();
    }
  };

  const showClear = current !== "" && !disabled && !readOnly;

  return (
    <span className={cx("ds-search-input", `ds-search-input--${size}`, rest.fullWidth && "ds-search-input--full", className)}>
      <TextInput
        ref={setRef}
        type="search"
        role="searchbox"
        size={size}
        startIcon={<SearchIcon />}
        className="ds-search-input__control"
        inputClassName={cx("ds-search-input__field", inputClassName)}
        value={current}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        readOnly={readOnly}
        aria-busy={loading || undefined}
        {...rest}
      />
      {(loading || showClear) && (
        <span className="ds-search-input__actions">
          {loading && <Spinner size="sm" label={loadingLabel} />}
          {showClear && (
            <button type="button" className="ds-search-input__clear" aria-label={clearLabel} onClick={clear}>
              <svg viewBox="0 0 16 16" fill="none" width="1em" height="1em" aria-hidden="true" focusable="false">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </span>
      )}
    </span>
  );
});

export default SearchInput;
