import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export interface ThemeProviderProps {
  children?: ReactNode;
  /** Initial theme when uncontrolled. Defaults to the OS preference (`prefers-color-scheme`). */
  defaultTheme?: Theme;
  /** Controlled theme */
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
  /** Element that receives `data-theme`. Defaults to `document.documentElement`. */
  target?: HTMLElement | null;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const systemTheme = (): Theme =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";

/** Holds the light/dark theme and applies it as `data-theme` on `target` (default `<html>`). */
function ThemeProvider({ children, defaultTheme, theme: controlled, onThemeChange, target }: ThemeProviderProps) {
  const [internal, setInternal] = useState<Theme>(() => defaultTheme ?? systemTheme());
  const theme = controlled ?? internal;

  useEffect(() => {
    const el = target ?? (typeof document !== "undefined" ? document.documentElement : null);
    if (el) el.dataset.theme = theme;
  }, [theme, target]);

  const setTheme = useCallback(
    (next: Theme) => {
      if (controlled === undefined) setInternal(next);
      onThemeChange?.(next);
    },
    [controlled, onThemeChange]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme: () => setTheme(theme === "light" ? "dark" : "light") }),
    [theme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Current theme and setters. Must be used inside `ThemeProvider`. */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export default ThemeProvider;
