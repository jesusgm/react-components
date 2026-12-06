import type { ComponentType, ReactNode } from "react";
import "./styles.css";

/** Props each `ListItem` receives: the item fields, `itemProps`, and the ones below */
export type ListItemProps<T> = T & {
  index: number;
  className: string;
  onClick: () => void;
};

export interface ListProps<T extends object> {
  /** Array of elements to list */
  children: T[];
  /** Component used to render each element. Without it, each item is rendered as a `<li>` (the item itself must then be renderable) */
  ListItem?: ComponentType<ListItemProps<T>>;
  /** Field used as React key and to detect the selected item */
  identifier?: keyof T & string;
  /** Class of the list */
  className?: string;
  /** Identifier value of the selected item */
  selected?: unknown;
  /** Called with the clicked item */
  onItemClick?: (item: T) => void;
  /** Additional props passed to each item */
  itemProps?: Record<string, unknown>;
}

function List<T extends object>({
  children,
  ListItem,
  selected,
  identifier,
  className,
  onItemClick,
  itemProps,
}: ListProps<T>) {
  const key = (identifier || "id") as keyof T;
  return (
    <div>
      <ul className={`ds-list ${className || ""}`}>
        {children.map((item, index) => {
          const id = item[key];
          const isSelected = id === selected;
          const itemClass = `ds-list__item ${isSelected ? "selected ds-list__item--selected" : ""}`;
          const onClick = () => onItemClick?.(item);
          if (ListItem) {
            return (
              <ListItem
                key={String(id)}
                {...item}
                {...itemProps}
                index={index}
                className={itemClass}
                onClick={onClick}
              />
            );
          }
          return (
            <li key={String(id)} {...itemProps} className={itemClass} onClick={onClick}>
              {item as ReactNode}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default List;
