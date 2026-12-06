import { useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface AccordionItem {
  /** Unique id of the section, used in `value` */
  id: string;
  /** Header text or content */
  title: ReactNode;
  /** Panel content */
  content: ReactNode;
  /** The section cannot be toggled */
  disabled?: boolean;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Sections to render, in order */
  items: AccordionItem[];
  /** Allow several sections open at once. Default false */
  multiple?: boolean;
  /** Ids of the open sections, controlled */
  value?: string[];
  /** Ids of the initially open sections, uncontrolled. Default [] */
  defaultValue?: string[];
  /** Called with the ids of the open sections */
  onChange?: (value: string[]) => void;
  /** Heading level wrapping each header button. Default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

const EMPTY: string[] = [];

function Accordion({
  items,
  multiple = false,
  value,
  defaultValue = EMPTY,
  onChange,
  headingLevel = 3,
  className,
  ...rest
}: AccordionProps) {
  const baseId = useId();
  const [open, setOpen] = useControllableState<string[]>(value, defaultValue, onChange);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const toggle = (id: string) => {
    if (open.includes(id)) setOpen(open.filter((v) => v !== id));
    else setOpen(multiple ? [...open, id] : [id]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const enabled = items.filter((item) => !item.disabled);
    const index = enabled.findIndex((item) => item.id === id);
    let target: AccordionItem | undefined;
    switch (event.key) {
      case "ArrowDown":
        target = enabled[(index + 1) % enabled.length];
        break;
      case "ArrowUp":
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
    if (target) buttonRefs.current.get(target.id)?.focus();
  };

  const Heading = `h${headingLevel}` as const;

  return (
    <div className={cx("ds-accordion", className)} {...rest}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const buttonId = `${baseId}-header-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id} className={cx("ds-accordion__item", isOpen && "ds-accordion__item--open")}>
            <Heading className="ds-accordion__heading">
              <button
                ref={(el) => {
                  if (el) buttonRefs.current.set(item.id, el);
                  else buttonRefs.current.delete(item.id);
                }}
                type="button"
                id={buttonId}
                className="ds-accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.id)}
                onKeyDown={(event) => onKeyDown(event, item.id)}
              >
                <span className="ds-accordion__title">{item.title}</span>
                <svg className="ds-accordion__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </Heading>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="ds-accordion__panel"
              hidden={!isOpen}
            >
              <div className="ds-accordion__content">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
