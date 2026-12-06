import { useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface TabItem {
  /** Unique id of the tab, used as its value */
  id: string;
  /** Text or content of the tab button */
  label: ReactNode;
  /** Content of the panel */
  content: ReactNode;
  /** The tab cannot be selected or focused with the keyboard */
  disabled?: boolean;
}

export type TabsOrientation = "horizontal" | "vertical";
export type TabsActivation = "automatic" | "manual";

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Tabs to render, in order */
  items: TabItem[];
  /** Id of the selected tab, controlled */
  value?: string;
  /** Id of the initially selected tab, uncontrolled. Default: the first enabled tab */
  defaultValue?: string;
  /** Called with the id of the newly selected tab */
  onChange?: (id: string) => void;
  /** Layout and arrow keys: Left/Right for horizontal, Up/Down for vertical. Default "horizontal" */
  orientation?: TabsOrientation;
  /** "automatic" selects a tab when it gets focus; "manual" requires Enter or Space. Default "automatic" */
  activation?: TabsActivation;
  /** Accessible label of the tab list */
  "aria-label"?: string;
}

function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  orientation = "horizontal",
  activation = "automatic",
  className,
  "aria-label": ariaLabel,
  ...rest
}: TabsProps) {
  const baseId = useId();
  const firstEnabled = items.find((item) => !item.disabled)?.id ?? "";
  const [selected, setSelected] = useControllableState<string>(value, defaultValue ?? firstEnabled, onChange);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const selectedItem = items.find((item) => item.id === selected && !item.disabled);
  const activeId = selectedItem ? selectedItem.id : firstEnabled;

  const tabId = (id: string) => `${baseId}-tab-${id}`;
  const panelId = (id: string) => `${baseId}-panel-${id}`;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentId: string) => {
    const enabled = items.filter((item) => !item.disabled);
    if (enabled.length === 0) return;
    const index = enabled.findIndex((item) => item.id === currentId);
    const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
    const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    let target: TabItem | undefined;
    switch (event.key) {
      case nextKey:
        target = enabled[(index + 1) % enabled.length];
        break;
      case prevKey:
        target = enabled[(index - 1 + enabled.length) % enabled.length];
        break;
      case "Home":
        target = enabled[0];
        break;
      case "End":
        target = enabled[enabled.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    tabRefs.current.get(target.id)?.focus();
    if (activation === "automatic") setSelected(target.id);
  };

  return (
    <div className={cx("ds-tabs", `ds-tabs--${orientation}`, className)} {...rest}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        className="ds-tabs__list"
      >
        {items.map((item) => {
          const isSelected = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) tabRefs.current.set(item.id, el);
                else tabRefs.current.delete(item.id);
              }}
              type="button"
              role="tab"
              id={tabId(item.id)}
              aria-selected={isSelected}
              aria-controls={panelId(item.id)}
              aria-disabled={item.disabled || undefined}
              disabled={item.disabled}
              tabIndex={isSelected ? 0 : -1}
              className={cx("ds-tabs__tab", isSelected && "ds-tabs__tab--selected")}
              onClick={() => !item.disabled && setSelected(item.id)}
              onKeyDown={(event) => onKeyDown(event, item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => {
        const isSelected = item.id === activeId;
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={panelId(item.id)}
            aria-labelledby={tabId(item.id)}
            hidden={!isSelected}
            tabIndex={0}
            className="ds-tabs__panel"
          >
            {isSelected ? item.content : null}
          </div>
        );
      })}
    </div>
  );
}

export default Tabs;
