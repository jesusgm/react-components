import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import Spinner from "../../atoms/spinner";
import { useClickOutside, useControllableState } from "../../hooks";
import { mergeRefs, useFloatingPosition } from "../../molecules/popover/positioning";
import { cx } from "../../utils/cx";
import Portal from "../../utils/portal";
import "./styles.css";

export type ComboboxSize = "sm" | "md" | "lg";

export interface ComboboxOption {
  /** Value reported by `onChange` */
  value: string;
  /** Text shown and matched against the input */
  label: string;
  /** Secondary text under the label */
  description?: string;
  /** Shown but not selectable */
  disabled?: boolean;
}

/** Returns `true` if `option` should be listed for the typed `inputValue`. */
export type ComboboxFilter = (option: ComboboxOption, inputValue: string) => boolean;

export interface ComboboxBaseProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "multiple" | "children"> {
  /** Options to choose from */
  options: ComboboxOption[];
  /** Whether the list is open (controlled) */
  open?: boolean;
  /** Initial open state of the list (uncontrolled) */
  defaultOpen?: boolean;
  /** Called when the list opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** Text in the input (controlled) */
  inputValue?: string;
  /** Initial text in the input (uncontrolled). Defaults to the selected label in single mode */
  defaultInputValue?: string;
  /** Called when the text in the input changes */
  onInputChange?: (inputValue: string) => void;
  /** Custom filter. Default: case-insensitive "contains" on the label. Pass `false` to show `options` as-is (server-side filtering) */
  filter?: ComboboxFilter | false;
  /** Show a loading indicator in the list */
  loading?: boolean;
  /** Text shown while `loading` */
  loadingText?: ReactNode;
  /** Text shown when no option matches */
  emptyText?: ReactNode;
  /** Height and padding, from the control-size tokens */
  size?: ComboboxSize;
  /** Marks the value as invalid (sets `aria-invalid` and a danger border) */
  invalid?: boolean;
  /** Stretch to the container width */
  fullWidth?: boolean;
  /** Offer a "Create" option for text that matches no option */
  creatable?: boolean;
  /** Called with the typed text when the "Create" option is chosen */
  onCreate?: (inputValue: string) => void;
  /** Label of the "Create" option */
  createLabel?: (inputValue: string) => string;
  /** Accessible label of the remove button of each chip (multiple mode) */
  removeLabel?: (label: string) => string;
  /** Accessible label of the button that toggles the list */
  toggleLabel?: string;
  /** Class name applied to the root wrapper (the native input receives the rest of the props) */
  className?: string;
  /** Class name applied to the floating list */
  listClassName?: string;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  /** Allow selecting several options (shown as chips) */
  multiple?: false;
  /** Selected value (controlled). `null` for none */
  value?: string | null;
  /** Initially selected value (uncontrolled) */
  defaultValue?: string | null;
  /** Called when the selection changes */
  onChange?: (value: string | null) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** Allow selecting several options (shown as chips) */
  multiple: true;
  /** Selected values (controlled) */
  value?: string[];
  /** Initially selected values (uncontrolled) */
  defaultValue?: string[];
  /** Called when the selection changes */
  onChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

type Item = { kind: "option"; key: string; option: ComboboxOption } | { kind: "create"; key: string; label: string };

const CREATE_KEY = "\u0000create";
const EMPTY: string[] = [];

const toArray = (value: string | string[] | null | undefined): string[] =>
  Array.isArray(value) ? value : value == null ? EMPTY : [value];

const defaultFilter: ComboboxFilter = (option, inputValue) =>
  option.label.toLowerCase().includes(inputValue.trim().toLowerCase());

function highlight(label: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return label;
  const index = label.toLowerCase().indexOf(q.toLowerCase());
  if (index === -1) return label;
  return (
    <>
      {label.slice(0, index)}
      <mark className="ds-combobox__match">{label.slice(index, index + q.length)}</mark>
      {label.slice(index + q.length)}
    </>
  );
}

/** Editable combobox with list autocomplete (WAI-ARIA APG), single or multiple selection. */
const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(props, ref) {
  const {
    multiple: _multiple,
    value: _value,
    defaultValue: _defaultValue,
    onChange: _onChange,
    options,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    inputValue: inputValueProp,
    defaultInputValue,
    onInputChange,
    filter = defaultFilter,
    loading = false,
    loadingText = "Loading…",
    emptyText = "No results",
    size = "md",
    invalid = false,
    fullWidth = false,
    creatable = false,
    onCreate,
    createLabel = (input: string) => `Create “${input}”`,
    removeLabel = (label: string) => `Remove ${label}`,
    toggleLabel = "Show options",
    disabled = false,
    className,
    listClassName,
    placeholder,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    onKeyDown,
    onBlur,
    onClick,
    ...rest
  } = props;

  const multiple = props.multiple === true;
  const emit = (next: string[]) => {
    if (props.multiple) props.onChange?.(next);
    else props.onChange?.(next[0] ?? null);
  };
  const [selected, setSelected] = useControllableState<string[]>(
    props.value === undefined ? undefined : toArray(props.value),
    toArray(props.defaultValue),
    emit
  );

  const labelOf = (value: string | undefined) => options.find((o) => o.value === value)?.label ?? "";
  const selectedLabel = multiple ? "" : labelOf(selected[0]);

  const [inputValue, setInputValue] = useControllableState<string>(
    inputValueProp,
    defaultInputValue ?? selectedLabel,
    onInputChange
  );
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const [dirty, setDirty] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const id = useId();
  const listboxId = `${id}-listbox`;
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const isOpen = open && !disabled;
  const position = useFloatingPosition(wrapperRef, popup, isOpen, "bottom-start", 4);
  const inputCallbackRef = useMemo(() => mergeRefs<HTMLInputElement>(inputRef, ref), [ref]);
  const popupCallbackRef = useCallback((node: HTMLDivElement | null) => {
    popupRef.current = node;
    setPopup(node);
  }, []);

  // In single mode the input mirrors the selected label until the user types.
  useEffect(() => {
    if (!multiple && !dirty) setInputValue(selectedLabel);
    // Only when the selected label changes.
  }, [selectedLabel]);

  const query = multiple || dirty ? inputValue : "";

  const items = useMemo<Item[]>(() => {
    const list: Item[] = (filter === false ? options : options.filter((o) => filter(o, query))).map((option) => ({
      kind: "option",
      key: option.value,
      option,
    }));
    const trimmed = query.trim();
    if (creatable && trimmed && !options.some((o) => o.label.toLowerCase() === trimmed.toLowerCase())) {
      list.push({ kind: "create", key: CREATE_KEY, label: createLabel(trimmed) });
    }
    return list;
    // createLabel is usually an inline function; it only affects the text.
  }, [options, filter, query, creatable]);

  const enabled = useMemo(() => items.filter((i) => i.kind === "create" || !i.option.disabled), [items]);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  // Typing highlights the first match (so Enter picks it); clearing the text removes the highlight.
  useEffect(() => {
    if (!dirty) return;
    setActiveKey(query.trim() ? (enabledRef.current[0]?.key ?? null) : null);
  }, [query, dirty]);

  // Drop the highlight if the option disappears (e.g. new async results).
  useEffect(() => {
    if (activeKey !== null && !enabled.some((i) => i.key === activeKey)) {
      setActiveKey(query.trim() ? (enabled[0]?.key ?? null) : null);
    }
  }, [enabled, activeKey, query]);

  useLayoutEffect(() => {
    if (!isOpen || !wrapperRef.current) return;
    const next = wrapperRef.current.getBoundingClientRect().width || undefined;
    setWidth((prev) => (prev === next ? prev : next));
  }, [isOpen, position]);

  const activeIndex = items.findIndex((i) => i.key === activeKey);
  const optionId = (index: number) => `${id}-option-${index}`;

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView?.({ block: "nearest" });
  }, [isOpen, activeIndex]);

  const close = () => {
    setOpen(false);
    setActiveKey(null);
  };

  useClickOutside([wrapperRef, popupRef], () => commitOnLeave(), isOpen);

  /** Single mode: leaving the field restores the selected label (or clears the selection if the text was emptied). */
  function commitOnLeave() {
    close();
    if (multiple || !dirty) return;
    setDirty(false);
    if (inputValue.trim() === "") setSelected(EMPTY);
    else setInputValue(selectedLabel);
  }

  const openList = (direction: "first" | "last" | "selected" | "none") => {
    setOpen(true);
    const list = enabledRef.current;
    if (direction === "none" || list.length === 0) return;
    if (direction === "selected") {
      const current = list.find((i) => i.kind === "option" && selected.includes(i.option.value));
      setActiveKey((current ?? list[0]).key);
    } else {
      setActiveKey(direction === "first" ? list[0].key : list[list.length - 1].key);
    }
  };

  const move = (delta: 1 | -1) => {
    const list = enabled;
    if (list.length === 0) return;
    const index = list.findIndex((i) => i.key === activeKey);
    const next = index === -1 ? (delta === 1 ? 0 : list.length - 1) : (index + delta + list.length) % list.length;
    setActiveKey(list[next].key);
  };

  const choose = (item: Item) => {
    if (item.kind === "create") {
      const text = query.trim();
      onCreate?.(text);
      setDirty(false);
      if (multiple) setInputValue("");
      else {
        setInputValue(text);
        close();
      }
      return;
    }
    const { option } = item;
    if (option.disabled) return;
    if (multiple) {
      setSelected((prev) =>
        prev.includes(option.value) ? prev.filter((v) => v !== option.value) : [...prev, option.value]
      );
      setInputValue("");
      setDirty(false);
      setActiveKey(option.value);
    } else {
      setSelected([option.value]);
      setInputValue(option.label);
      setDirty(false);
      close();
    }
  };

  const removeValue = (value: string) => setSelected((prev) => prev.filter((v) => v !== value));

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!isOpen) openList(event.altKey ? "none" : "selected");
        else move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!isOpen) openList(event.altKey ? "none" : "last");
        else move(-1);
        break;
      case "Home":
      case "End":
        if (isOpen && enabled.length > 0) {
          event.preventDefault();
          setActiveKey(event.key === "Home" ? enabled[0].key : enabled[enabled.length - 1].key);
        }
        break;
      case "Enter":
        if (isOpen && activeIndex >= 0) {
          event.preventDefault();
          choose(items[activeIndex]);
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          close();
        } else if (inputValue !== "" || (!multiple && selected.length > 0)) {
          event.preventDefault();
          setInputValue("");
          setDirty(false);
          if (!multiple) setSelected(EMPTY);
        }
        break;
      case "Tab":
        if (isOpen) commitOnLeave();
        break;
      case "Backspace":
        if (multiple && inputValue === "" && selected.length > 0) {
          removeValue(selected[selected.length - 1]);
        }
        break;
    }
  };

  return (
    <>
      <div
        ref={wrapperRef}
        className={cx(
          "ds-combobox",
          `ds-combobox--${size}`,
          multiple && "ds-combobox--multiple",
          invalid && "ds-combobox--invalid",
          disabled && "ds-combobox--disabled",
          fullWidth && "ds-combobox--full",
          className
        )}
      >
        {multiple &&
          selected.map((value) => {
            const label = labelOf(value) || value;
            return (
              <span key={value} className="ds-combobox__chip">
                <span className="ds-combobox__chip-label">{label}</span>
                {!disabled && (
                  <button
                    type="button"
                    tabIndex={-1}
                    className="ds-combobox__chip-remove"
                    aria-label={removeLabel(label)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      removeValue(value);
                      inputRef.current?.focus();
                    }}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </span>
            );
          })}
        <input
          type="text"
          autoComplete="off"
          {...rest}
          ref={inputCallbackRef}
          role="combobox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          placeholder={multiple && selected.length > 0 ? undefined : placeholder}
          className="ds-combobox__input"
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value);
            setDirty(true);
            setOpen(true);
          }}
          onClick={(event) => {
            onClick?.(event);
            if (!disabled) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            onBlur?.(event);
            commitOnLeave();
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          className="ds-combobox__toggle"
          aria-label={toggleLabel}
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (isOpen) close();
            else {
              openList("none");
              inputRef.current?.focus();
            }
          }}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {isOpen && (
        <Portal>
          <div
            ref={popupCallbackRef}
            className={cx("ds-combobox__popup", `ds-combobox__popup--${size}`, listClassName)}
            onMouseDown={(event) => event.preventDefault()}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              width,
              visibility: position ? undefined : "hidden",
            }}
          >
            <ul
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-multiselectable={multiple || undefined}
              className="ds-combobox__listbox"
            >
              {items.map((item, index) => {
                const active = index === activeIndex;
                if (item.kind === "create") {
                  return (
                    <li
                      key={item.key}
                      id={optionId(index)}
                      role="option"
                      aria-selected={false}
                      className={cx("ds-combobox__option", "ds-combobox__option--create", active && "ds-combobox__option--active")}
                      onMouseMove={() => !active && setActiveKey(item.key)}
                      onClick={() => choose(item)}
                    >
                      <span className="ds-combobox__option-label">{item.label}</span>
                    </li>
                  );
                }
                const { option } = item;
                const isSelected = selected.includes(option.value);
                return (
                  <li
                    key={item.key}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    className={cx(
                      "ds-combobox__option",
                      active && "ds-combobox__option--active",
                      isSelected && "ds-combobox__option--selected",
                      option.disabled && "ds-combobox__option--disabled"
                    )}
                    onMouseMove={() => !active && !option.disabled && setActiveKey(item.key)}
                    onClick={() => choose(item)}
                  >
                    <span className="ds-combobox__option-text">
                      <span className="ds-combobox__option-label">{highlight(option.label, query)}</span>
                      {option.description && <span className="ds-combobox__option-description">{option.description}</span>}
                    </span>
                    {isSelected && (
                      <svg className="ds-combobox__check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                        <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ul>
            {loading ? (
              <div className="ds-combobox__status">
                <Spinner size="sm" label={typeof loadingText === "string" ? loadingText : "Loading"} />
                <span aria-hidden="true">{loadingText}</span>
              </div>
            ) : (
              items.length === 0 && (
                <div role="status" className="ds-combobox__status">
                  {emptyText}
                </div>
              )
            )}
          </div>
        </Portal>
      )}
    </>
  );
});

export default Combobox;
