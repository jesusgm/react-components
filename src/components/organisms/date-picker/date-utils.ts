/**
 * Pure date helpers for Calendar / DatePicker (native `Date` only, local time).
 * Internal module: not part of the public API.
 */

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Same date at 00:00 local time. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whether both dates fall on the same calendar day. */
export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Whether both dates fall in the same month of the same year. */
export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Compares calendar days: negative if `a` is before `b`, 0 if same day, positive if after. */
export function compareDay(a: Date, b: Date): number {
  return startOfDay(a).getTime() - startOfDay(b).getTime();
}

/** Adds `amount` days (calendar arithmetic, safe across DST changes). */
export function addDays(date: Date, amount: number): Date {
  const result = startOfDay(date);
  result.setDate(result.getDate() + amount);
  return result;
}

/** Number of days in the given month (0-based month). */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Adds `amount` months, clamping the day to the last day of the target month (Jan 31 + 1 = Feb 28/29). */
export function addMonths(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const day = Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
  return new Date(target.getFullYear(), target.getMonth(), day);
}

/** Adds `amount` years (Feb 29 clamps to Feb 28). */
export function addYears(date: Date, amount: number): Date {
  return addMonths(date, amount * 12);
}

/** First day of the month of `date`. */
export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** First day of the week containing `date`. */
export function startOfWeek(date: Date, weekStartsOn: WeekStart = 1): Date {
  const offset = (date.getDay() - weekStartsOn + 7) % 7;
  return addDays(date, -offset);
}

/** Last day of the week containing `date`. */
export function endOfWeek(date: Date, weekStartsOn: WeekStart = 1): Date {
  return addDays(startOfWeek(date, weekStartsOn), 6);
}

/**
 * The 42 days (6 weeks) shown for a month, starting on `weekStartsOn`.
 * Returned as 6 rows of 7 dates; leading/trailing days belong to the adjacent months.
 */
export function getMonthGrid(year: number, month: number, weekStartsOn: WeekStart = 1): Date[][] {
  const first = startOfWeek(new Date(year, month, 1), weekStartsOn);
  const weeks: Date[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) week.push(addDays(first, w * 7 + d));
    weeks.push(week);
  }
  return weeks;
}

/** Clamps `date` between `min` and `max` (by calendar day). */
export function clampDate(date: Date, min?: Date | null, max?: Date | null): Date {
  if (min && compareDay(date, min) < 0) return startOfDay(min);
  if (max && compareDay(date, max) > 0) return startOfDay(max);
  return date;
}

/** Whether `date` is outside `[min, max]` (by calendar day). */
export function isOutOfRange(date: Date, min?: Date | null, max?: Date | null): boolean {
  return Boolean((min && compareDay(date, min) < 0) || (max && compareDay(date, max) > 0));
}

/** Builds a local date, returning `null` if the parts do not form a real date (e.g. Feb 30). */
export function createValidDate(year: number, month: number, day: number): Date | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (month < 0 || month > 11 || day < 1) return null;
  const date = new Date(year, month, day);
  date.setFullYear(year); // avoid the 0-99 → 1900s mapping of the Date constructor
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return date;
}

/** `yyyy-mm-dd` for a local date. */
export function toISODate(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parses `yyyy-mm-dd` as a local date (never UTC). */
export function parseISODate(text: string): Date | null {
  const match = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(text);
  if (!match) return null;
  return createValidDate(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/** Order of the day / month / year fields in the numeric format of `locale` (e.g. `["month","day","year"]` for en-US). */
export function getDateFieldOrder(locale: string): Array<"day" | "month" | "year"> {
  const parts = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(
    new Date(2001, 10, 22)
  );
  const order = parts
    .map((p) => p.type)
    .filter((t): t is "day" | "month" | "year" => t === "day" || t === "month" || t === "year");
  return order.length === 3 ? order : ["month", "day", "year"];
}

/** Parses a numeric date typed in the order of `locale` (e.g. `12/31/2026` in en-US, `31/12/2026` in es-ES). */
export function parseLocaleDate(text: string, locale: string): Date | null {
  const pieces = text.trim().split(/[^\d]+/).filter(Boolean);
  if (pieces.length !== 3) return null;
  const order = getDateFieldOrder(locale);
  const fields: Record<string, number> = {};
  order.forEach((field, index) => {
    fields[field] = Number(pieces[index]);
  });
  let year = fields.year;
  if (pieces[order.indexOf("year")].length <= 2) year += 2000;
  return createValidDate(year, fields.month - 1, fields.day);
}

/** Default DatePicker parser: ISO `yyyy-mm-dd` first, then the numeric format of `locale`. */
export function parseDate(text: string, locale: string): Date | null {
  return parseISODate(text) ?? parseLocaleDate(text, locale);
}

/** Default DatePicker formatter: numeric date in `locale` (e.g. `12/06/2026` in en-US). */
export function formatDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Weekday names starting on `weekStartsOn`. */
export function getWeekdays(locale: string, weekStartsOn: WeekStart, width: "short" | "narrow" | "long"): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: width });
  // 2023-01-01 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => formatter.format(new Date(2023, 0, 1 + ((weekStartsOn + i) % 7))));
}
