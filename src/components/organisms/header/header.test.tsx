import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Header from "./index";
import ThemeProvider from "../../utils/theme-provider";

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.theme;
});

const links = [
  { label: "Home", href: "#home", active: true },
  { label: "About", href: "#about" },
];

describe("Header", () => {
  it("renders a header with brand, nav and actions", () => {
    render(<Header brand="Acme" links={links} actions={<button>Login</button>} />);
    expect(screen.getByRole("banner")).toBeTruthy();
    expect(screen.getByText("Acme")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Login" })).toBeTruthy();
  });

  it("marks the active link with aria-current", () => {
    render(<Header links={links} />);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "About" }).getAttribute("aria-current")).toBeNull();
  });

  it("renders links without href as buttons and calls onClick", () => {
    const onClick = vi.fn();
    render(<Header links={[{ label: "Settings", onClick }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("toggles the mobile menu with aria-expanded and aria-controls", () => {
    render(<Header links={links} />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    const nav = screen.getByRole("navigation");
    expect(toggle.getAttribute("aria-controls")).toBe(nav.id);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-label")).toBe("Close menu");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes the menu when a link is clicked", () => {
    render(<Header links={links} />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("link", { name: "About" }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("accepts custom labels", () => {
    render(<Header links={links} labels={{ openMenu: "Menu", nav: "Primary" }} />);
    expect(screen.getByRole("button", { name: "Menu" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeTruthy();
  });

  it("applies the sticky modifier and forwards props", () => {
    render(<Header sticky className="extra" data-testid="hdr" />);
    const el = screen.getByTestId("hdr");
    expect(el.className.includes("ds-header--sticky")).toBe(true);
    expect(el.className.includes("extra")).toBe(true);
  });

  it("toggles the theme without a ThemeProvider", () => {
    document.documentElement.dataset.theme = "light";
    render(<Header showThemeToggle />);
    const btn = screen.getByRole("button", { name: "Switch to dark theme" });
    act(() => {
      fireEvent.click(btn);
    });
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeTruthy();
  });

  it("uses the ThemeProvider when present", () => {
    const onThemeChange = vi.fn();
    render(
      <ThemeProvider defaultTheme="dark" onThemeChange={onThemeChange}>
        <Header showThemeToggle />
      </ThemeProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
    expect(onThemeChange).toHaveBeenCalledWith("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
