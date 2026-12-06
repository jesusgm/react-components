import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Breadcrumb from "./index";

afterEach(cleanup);

const items = [
  { label: "Home", href: "/" },
  { label: "Spain", href: "/es" },
  { label: "Catalonia", href: "/es/cat" },
  { label: "Barcelona", href: "/es/cat/bcn" },
  { label: "Hotel" },
];

describe("Breadcrumb", () => {
  it("renders a nav with an ordered list", () => {
    render(<Breadcrumb items={items} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.querySelector("ol")).toBeTruthy();
    expect(screen.getAllByRole("listitem").length).toBe(5);
    expect(screen.getByRole("link", { name: "Spain" }).getAttribute("href")).toBe("/es");
  });

  it("marks the last item as current page and not a link", () => {
    render(<Breadcrumb items={items} />);
    const current = screen.getByText("Hotel");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.tagName).not.toBe("A");
    expect(screen.queryByRole("link", { name: "Hotel" })).toBe(null);
  });

  it("renders separators hidden from assistive tech", () => {
    const { container } = render(<Breadcrumb items={items} separator=">" />);
    const separators = container.querySelectorAll(".ds-breadcrumb__separator");
    expect(separators.length).toBe(4);
    expect(separators[0].textContent).toBe(">");
    expect(separators[0].getAttribute("aria-hidden")).toBe("true");
  });

  it("renders a button for items with onClick only", () => {
    const onClick = vi.fn();
    render(<Breadcrumb items={[{ label: "Back", onClick }, { label: "Here" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClick).toHaveBeenCalled();
  });

  it("collapses middle items and expands them", () => {
    render(<Breadcrumb items={items} maxItems={3} />);
    expect(screen.getAllByRole("listitem").length).toBe(4);
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Spain" })).toBe(null);
    expect(screen.getByRole("link", { name: "Barcelona" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show full path" }));
    expect(screen.getAllByRole("listitem").length).toBe(5);
    expect(screen.getByRole("link", { name: "Spain" })).toBeTruthy();
  });

  it("does not collapse when items fit", () => {
    render(<Breadcrumb items={items} maxItems={5} />);
    expect(screen.queryByRole("button")).toBe(null);
  });
});
