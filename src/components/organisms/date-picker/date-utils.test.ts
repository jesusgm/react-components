import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  addYears,
  clampDate,
  compareDay,
  createValidDate,
  endOfWeek,
  getDateFieldOrder,
  getMonthGrid,
  getWeekdays,
  isSameDay,
  parseDate,
  parseISODate,
  parseLocaleDate,
  startOfWeek,
  toISODate,
} from "./date-utils";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

describe("date-utils", () => {
  it("isSameDay ignores time and handles null", () => {
    expect(isSameDay(new Date(2026, 0, 5, 10), new Date(2026, 0, 5, 23))).toBe(true);
    expect(isSameDay(d(2026, 1, 5), d(2026, 1, 6))).toBe(false);
    expect(isSameDay(null, d(2026, 1, 5))).toBe(false);
  });

  it("addDays crosses month and year boundaries", () => {
    expect(toISODate(addDays(d(2026, 1, 31), 1))).toBe("2026-02-01");
    expect(toISODate(addDays(d(2026, 1, 1), -1))).toBe("2025-12-31");
    expect(toISODate(addDays(d(2026, 3, 1), 30))).toBe("2026-03-31");
  });

  it("addMonths clamps to the end of the target month", () => {
    expect(toISODate(addMonths(d(2026, 1, 31), 1))).toBe("2026-02-28");
    expect(toISODate(addMonths(d(2024, 1, 31), 1))).toBe("2024-02-29");
    expect(toISODate(addMonths(d(2026, 3, 31), -1))).toBe("2026-02-28");
    expect(toISODate(addMonths(d(2026, 12, 15), 1))).toBe("2027-01-15");
    expect(toISODate(addYears(d(2024, 2, 29), 1))).toBe("2025-02-28");
  });

  it("startOfWeek / endOfWeek respect weekStartsOn", () => {
    // 2026-12-06 is a Sunday
    expect(toISODate(startOfWeek(d(2026, 12, 6), 1))).toBe("2026-11-30");
    expect(toISODate(startOfWeek(d(2026, 12, 6), 0))).toBe("2026-12-06");
    expect(toISODate(endOfWeek(d(2026, 12, 6), 1))).toBe("2026-12-06");
    expect(toISODate(endOfWeek(d(2026, 12, 6), 0))).toBe("2026-12-12");
    expect(toISODate(startOfWeek(d(2026, 12, 9), 6))).toBe("2026-12-05");
  });

  it("getMonthGrid returns 6 weeks starting on weekStartsOn", () => {
    const grid = getMonthGrid(2026, 1, 1); // February 2026 starts on Sunday
    expect(grid.length).toBe(6);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    expect(toISODate(grid[0][0])).toBe("2026-01-26");
    expect(grid[0][0].getDay()).toBe(1);
    expect(toISODate(grid[0][6])).toBe("2026-02-01");
    expect(toISODate(grid[5][6])).toBe("2026-03-08");

    const sunday = getMonthGrid(2026, 1, 0);
    expect(toISODate(sunday[0][0])).toBe("2026-02-01");
  });

  it("compareDay and clampDate work by calendar day", () => {
    expect(compareDay(new Date(2026, 0, 5, 23), new Date(2026, 0, 5, 1))).toBe(0);
    expect(compareDay(d(2026, 1, 4), d(2026, 1, 5)) < 0).toBe(true);
    expect(toISODate(clampDate(d(2026, 1, 1), d(2026, 1, 10), d(2026, 1, 20)))).toBe("2026-01-10");
    expect(toISODate(clampDate(d(2026, 1, 25), d(2026, 1, 10), d(2026, 1, 20)))).toBe("2026-01-20");
    expect(toISODate(clampDate(d(2026, 1, 15), d(2026, 1, 10), d(2026, 1, 20)))).toBe("2026-01-15");
  });

  it("createValidDate rejects impossible dates", () => {
    expect(createValidDate(2026, 1, 30)).toBe(null);
    expect(createValidDate(2026, 12, 1)).toBe(null);
    expect(createValidDate(2024, 1, 29)?.getDate()).toBe(29);
  });

  it("parses ISO dates as local dates", () => {
    const date = parseISODate("2026-03-09");
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(2);
    expect(date?.getDate()).toBe(9);
    expect(parseISODate("2026-02-30")).toBe(null);
    expect(parseISODate("nope")).toBe(null);
  });

  it("parses numeric dates in the locale field order", () => {
    expect(getDateFieldOrder("en-US")).toEqual(["month", "day", "year"]);
    expect(getDateFieldOrder("en-GB")).toEqual(["day", "month", "year"]);
    expect(toISODate(parseLocaleDate("12/31/2026", "en-US")!)).toBe("2026-12-31");
    expect(toISODate(parseLocaleDate("31/12/2026", "en-GB")!)).toBe("2026-12-31");
    expect(toISODate(parseLocaleDate("1/2/26", "en-US")!)).toBe("2026-01-02");
    expect(parseLocaleDate("31/12/2026", "en-US")).toBe(null);
    expect(toISODate(parseDate("2026-12-31", "en-GB")!)).toBe("2026-12-31");
  });

  it("getWeekdays starts on weekStartsOn", () => {
    expect(getWeekdays("en-US", 1, "short")[0]).toBe("Mon");
    expect(getWeekdays("en-US", 0, "long")[0]).toBe("Sunday");
  });
});
