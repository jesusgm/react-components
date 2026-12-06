/** Minimal shape needed to score a command. */
export interface ScorableCommand {
  label: string;
  keywords?: string[];
}

const isWordBoundary = (text: string, index: number) => index === 0 || !/[\p{L}\p{N}]/u.test(text[index - 1]);

function scoreText(query: string, text: string): number {
  const hay = text.toLowerCase();
  if (hay === query) return 120;
  if (hay.startsWith(query)) return 100;
  let index = hay.indexOf(query);
  while (index !== -1) {
    if (isWordBoundary(hay, index)) return 80;
    index = hay.indexOf(query, index + 1);
  }
  if (hay.includes(query)) return 60;

  // Subsequence: every query character, in order. Tighter spans and word-start hits score higher.
  let pos = 0;
  let first = -1;
  let boundaryHits = 0;
  for (const char of query) {
    const found = hay.indexOf(char, pos);
    if (found === -1) return 0;
    if (first === -1) first = found;
    if (isWordBoundary(hay, found)) boundaryHits++;
    pos = found + 1;
  }
  const span = pos - first;
  return 10 + 20 * (query.length / span) + 2 * boundaryHits;
}

/**
 * Relevance of `command` for `query`: `0` means no match, higher is better.
 * Matches the label and the keywords case-insensitively: exact > prefix > word prefix > substring > in-order
 * characters (fuzzy). Keyword matches rank slightly below label matches; shorter labels win ties.
 * An empty query matches everything with score 1.
 */
export function scoreCommand(query: string, command: ScorableCommand): number {
  const q = query.trim().toLowerCase();
  if (q === "") return 1;
  const labelScore = scoreText(q, command.label);
  const keywordScore = Math.max(0, ...(command.keywords ?? []).map((k) => scoreText(q, k) - 5));
  const best = Math.max(labelScore, keywordScore);
  if (best <= 0) return 0;
  return best + 1 / (1 + command.label.length);
}
