import { useState, type DragEvent, type ReactNode } from "react";
import Draggable from "./draggable";
import Button from "../../atoms/button";
import "./styles.css";

export type { DraggableProps } from "./draggable";

export interface DropableItem {
  id: string | number;
  name: ReactNode;
}

export interface DropableListProps {
  /** Data types accepted on drop (must match the Draggable `type`) */
  types?: string[];
  /** Initial items */
  value?: DropableItem[];
  /** Text shown while the list is empty */
  emptyText?: string;
  /** Text of each item's remove button. Default "Remove" */
  removeLabel?: string;
}

function DropableList({ types = [], value, emptyText = "Drag items here", removeLabel = "Remove" }: DropableListProps) {
  const [list, setList] = useState<DropableItem[]>(value ? value : []);
  const [over, setOver] = useState(false);

  const accepts = (e: DragEvent) => types.some((t) => e.dataTransfer.types.includes(t));

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (accepts(e)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      setOver(true);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    const type = types.find((t) => e.dataTransfer.types.includes(t));
    if (!type) return;
    const item = JSON.parse(e.dataTransfer.getData(type)) as DropableItem;
    setList((prev) => [...prev, item]);
  };

  const remove = (i: number) => setList((prev) => prev.filter((_elm, index) => index !== i));

  return (
    <div
      className={`ds-dropable-list ${over ? "ds-dropable-list--over" : ""}`}
      onDragOver={onDragOver}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      {list.length === 0 ? <p className="ds-dropable-list__empty">{emptyText}</p> : null}
      <ul className="ds-dropable-list__items">
        {list.map((listItem, pos) => (
          <li key={`${listItem.id}-${pos}`} className="ds-dropable-list__item">
            <span>{listItem.name}</span>
            <Button variant="ghost" size="sm" aria-label={
                typeof listItem.name === "string" || typeof listItem.name === "number"
                  ? `${removeLabel} ${listItem.name}`
                  : undefined
              } onClick={() => remove(pos)}>
              {removeLabel}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Draggable };
export default DropableList;
