import type { HTMLAttributes } from "react";
import "./styles.css";

export interface DraggableProps extends HTMLAttributes<HTMLDivElement> {
  /** Data type used to match the DropableList `types` */
  type: string;
  /** Serialized data transferred on drop (JSON of a `DropableItem` for DropableList) */
  data: string;
}

function Draggable({ type, data, children, className = "", ...rest }: DraggableProps) {
  return (
    <div
      className={`ds-draggable ${className}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(type, data);
        e.dataTransfer.effectAllowed = "copy";
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Draggable;
