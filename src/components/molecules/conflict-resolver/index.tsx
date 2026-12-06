import { useState } from "react";
import ConflictItem from "./components/conflictItem";
import type { Conflict, ConflictId, ConflictResolution } from "./types";

export type { Conflict, ConflictId, ConflictResolution };

export interface ConflictResolverProps {
  /** List of conflicts to resolve */
  conflicts: Conflict[];
  /** Called with the resolved values (`{ [id]: value }`) on every change */
  onChange?: (resolution: ConflictResolution) => void;
}

function ConflictResolver({ conflicts, onChange }: ConflictResolverProps) {
  const [result, setResult] = useState<ConflictResolution>({});

  const resolve = (id: ConflictId, value: string) => {
    setResult((prev) => {
      const next = { ...prev, [id]: value };
      if (onChange) onChange(next);
      return next;
    });
  };

  return (
    <div className="ds-conflict-resolver">
      <div className="ds-conflict-resolver__header">
        <span>Local</span>
        <span>Resultado</span>
        <span>Remoto</span>
      </div>
      {conflicts.map((conflict) => (
        <ConflictItem key={conflict.id} data={conflict} result={result[conflict.id]} resolve={resolve} />
      ))}
    </div>
  );
}

export default ConflictResolver;
