import { useCallback, useEffect, useId, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import Button from "../../atoms/button";
import { cx } from "../../utils/cx";
import { useTheme, type Theme, type ThemeContextValue } from "../../utils/theme-provider";
import "./styles.css";

export interface HeaderLink {
  /** Visible text of the link */
  label: ReactNode;
  /** Destination. Without `href` the link is rendered as a button */
  href?: string;
  /** Click handler (called for both anchors and buttons) */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Marks the current page (`aria-current="page"`) */
  active?: boolean;
}

export interface HeaderLabels {
  /** Accessible label of the hamburger button while the menu is closed */
  openMenu?: string;
  /** Accessible label of the hamburger button while the menu is open */
  closeMenu?: string;
  /** Accessible label of the main navigation */
  nav?: string;
  /** Label of the theme toggle while the light theme is active */
  switchToDark?: string;
  /** Label of the theme toggle while the dark theme is active */
  switchToLight?: string;
}

export interface HeaderProps extends HTMLAttributes<HTMLElement> {
  /** Logo / product name shown on the left */
  brand?: ReactNode;
  /** Main navigation links */
  links?: HeaderLink[];
  /** Content on the right side (buttons, avatar…) */
  actions?: ReactNode;
  /** Stick to the top of the viewport while scrolling */
  sticky?: boolean;
  /** Render a light/dark theme toggle. Uses `ThemeProvider` when present, otherwise toggles `data-theme` on `<html>` */
  showThemeToggle?: boolean;
  /** Overridable texts */
  labels?: HeaderLabels;
}

const DEFAULT_LABELS: Required<HeaderLabels> = {
  openMenu: "Open menu",
  closeMenu: "Close menu",
  nav: "Main",
  switchToDark: "Switch to dark theme",
  switchToLight: "Switch to light theme",
};

function useOptionalTheme(): ThemeContextValue | null {
  try {
    return useTheme();
  } catch {
    return null;
  }
}

const readDocumentTheme = (): Theme => {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.dataset.theme;
  if (attr === "dark" || attr === "light") return attr;
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

/** Theme from `ThemeProvider` if available, otherwise a fallback that writes `data-theme` on `<html>`. */
function useThemeToggle(): { theme: Theme; toggle: () => void } {
  const ctx = useOptionalTheme();
  const [fallback, setFallback] = useState<Theme>("light");

  useEffect(() => {
    if (!ctx) setFallback(readDocumentTheme());
  }, [ctx]);

  const toggleFallback = useCallback(() => {
    setFallback((prev) => {
      const next: Theme = prev === "light" ? "dark" : "light";
      if (typeof document !== "undefined") document.documentElement.dataset.theme = next;
      return next;
    });
  }, []);

  if (ctx) return { theme: ctx.theme, toggle: ctx.toggleTheme };
  return { theme: fallback, toggle: toggleFallback };
}

function ThemeToggle({ labels }: { labels: Required<HeaderLabels> }) {
  const { theme, toggle } = useThemeToggle();
  const label = theme === "dark" ? labels.switchToLight : labels.switchToDark;
  return (
    <Button variant="ghost" iconOnly aria-label={label} title={label} onClick={toggle} className="ds-header__theme">
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <path
            d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" />
        </svg>
      )}
    </Button>
  );
}

/** Application navbar with brand, main links, actions, a responsive mobile menu and an optional theme toggle. */
function Header({
  brand,
  links = [],
  actions,
  sticky = false,
  showThemeToggle = false,
  labels,
  className,
  ...rest
}: HeaderProps) {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [menuOpen, setMenuOpen] = useState(false);
  const navId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const hasLinks = links.length > 0;

  return (
    <header
      className={cx("ds-header", sticky && "ds-header--sticky", menuOpen && "ds-header--menu-open", className)}
      {...rest}
    >
      <div className="ds-header__bar">
        {hasLinks && (
          <Button
            variant="ghost"
            iconOnly
            className="ds-header__toggle"
            aria-expanded={menuOpen}
            aria-controls={navId}
            aria-label={menuOpen ? l.closeMenu : l.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </Button>
        )}
        {brand !== undefined && <div className="ds-header__brand">{brand}</div>}
        {hasLinks && (
          <nav id={navId} aria-label={l.nav} className="ds-header__nav">
            <ul className="ds-header__links">
              {links.map((link, index) => {
                const linkClass = cx("ds-header__link", link.active && "ds-header__link--active");
                const handleClick = (event: MouseEvent<HTMLElement>) => {
                  link.onClick?.(event);
                  setMenuOpen(false);
                };
                return (
                  <li key={index} className="ds-header__item">
                    {link.href !== undefined ? (
                      <a
                        href={link.href}
                        className={linkClass}
                        aria-current={link.active ? "page" : undefined}
                        onClick={handleClick}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={linkClass}
                        aria-current={link.active ? "page" : undefined}
                        onClick={handleClick}
                      >
                        {link.label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
        {(actions !== undefined || showThemeToggle) && (
          <div className="ds-header__actions">
            {actions}
            {showThemeToggle && <ThemeToggle labels={l} />}
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
