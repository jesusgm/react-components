import { describe, expect, it } from "vitest";
import { scoreCommand } from "./score";

const cmd = (label: string, keywords?: string[]) => ({ label, keywords });

describe("scoreCommand", () => {
  it("matches everything with an empty query", () => {
    expect(scoreCommand("", cmd("Open file"))).toBe(1);
    expect(scoreCommand("   ", cmd("Open file"))).toBe(1);
  });

  it("returns 0 when the characters are not all present in order", () => {
    expect(scoreCommand("xyz", cmd("Open file"))).toBe(0);
    expect(scoreCommand("elif", cmd("file"))).toBe(0);
  });

  it("is case-insensitive", () => {
    expect(scoreCommand("OPEN", cmd("open file")) > 0).toBe(true);
  });

  it("ranks prefix > word prefix > substring > fuzzy", () => {
    const prefix = scoreCommand("set", cmd("Settings"));
    const word = scoreCommand("set", cmd("Reset settings"));
    const substring = scoreCommand("set", cmd("Asset manager"));
    const fuzzy = scoreCommand("set", cmd("Save every tab"));
    expect(prefix > word).toBe(true);
    expect(word > substring).toBe(true);
    expect(substring > fuzzy).toBe(true);
    expect(fuzzy > 0).toBe(true);
  });

  it("prefers tighter fuzzy matches", () => {
    expect(scoreCommand("gs", cmd("Go settings")) > scoreCommand("gs", cmd("Toggle sidebar visibility"))).toBe(true);
  });

  it("matches keywords, slightly below the label", () => {
    const viaKeyword = scoreCommand("pref", cmd("Settings", ["preferences"]));
    const viaLabel = scoreCommand("pref", cmd("Preferences"));
    expect(viaKeyword > 0).toBe(true);
    expect(viaLabel > viaKeyword).toBe(true);
  });

  it("breaks ties with the shorter label", () => {
    expect(scoreCommand("new", cmd("New file")) > scoreCommand("new", cmd("New window from template"))).toBe(true);
  });
});
