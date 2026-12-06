export type ConflictId = string | number;

export interface Conflict {
  id: ConflictId;
  /** Local version of the value */
  local?: string;
  /** Remote version of the value */
  remote?: string;
}

/** Resolved values by conflict id */
export type ConflictResolution = Record<ConflictId, string>;
