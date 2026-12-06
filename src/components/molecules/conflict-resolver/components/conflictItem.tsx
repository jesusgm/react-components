import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faArrowLeft, faXmark } from "@fortawesome/free-solid-svg-icons";
import Button from "../../../atoms/button";
import type { Conflict, ConflictId } from "../types";

import "./styles.css";

interface ConflictItemProps {
  data: Conflict;
  result?: string;
  resolve: (id: ConflictId, value: string) => void;
}

function ConflictItem({ data, resolve, result }: ConflictItemProps) {
  return (
    <div className="ds-conflict-item">
      <div className="ds-conflict-item__cell ds-conflict-item__cell--local">
        <span className="ds-conflict-item__data">{data.local}</span>
        <Button variant="ghost" size="sm" iconOnly aria-label="Usar local" onClick={() => resolve(data.id, data.local ?? "")}>
          <FontAwesomeIcon icon={faArrowRight} />
        </Button>
      </div>
      <div
        className={`ds-conflict-item__cell ds-conflict-item__cell--result ${
          result ? "ds-conflict-item__cell--resolved" : ""
        }`}
      >
        <span className="ds-conflict-item__data">{result}</span>
        <Button variant="ghost" size="sm" iconOnly aria-label="Limpiar" onClick={() => resolve(data.id, "")}>
          <FontAwesomeIcon icon={faXmark} />
        </Button>
      </div>
      <div className="ds-conflict-item__cell ds-conflict-item__cell--remote">
        <Button variant="ghost" size="sm" iconOnly aria-label="Usar remoto" onClick={() => resolve(data.id, data.remote ?? "")}>
          <FontAwesomeIcon icon={faArrowLeft} />
        </Button>
        <span className="ds-conflict-item__data">{data.remote}</span>
      </div>
    </div>
  );
}

export default ConflictItem;
