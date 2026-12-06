import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Sidebar, { type SidebarItem } from "./index";

afterEach(cleanup);

const items: SidebarItem[] = [
  { id: "home", label: "Home", icon: <span>H</span>, badge: 3 },
  { id: "docs", label: "Docs", href: "#docs" },
  {
    id: "projects",
    label: "Projects",
    children: [
      { id: "alpha", label: "Alpha" },
      { id: "beta", label: "Beta" },
    ],
  },
  { id: "admin", label: "Admin", children: [{ id: "users", label: "Users" }] },
];

describe("Sidebar", () => {
  it("renders a labelled nav", () => {
    render(<Sidebar items={items} />);
    expect(screen.getByRole("navigation", { name: "Sidebar" })).toBeTruthy();
  });

  it("allows overriding the nav label", () => {
    render(<Sidebar items={items} aria-label="Docs menu" />);
    expect(screen.getByRole("navigation", { name: "Docs menu" })).toBeTruthy();
  });

  it("renders href items as links and marks the active one", () => {
    render(<Sidebar items={items} activeId="docs" />);
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.getAttribute("href")).toBe("#docs");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: /Home/ }).getAttribute("aria-current")).toBeNull();
  });

  it("calls onNavigate and item onClick for leaf items", () => {
    const onNavigate = vi.fn();
    const onClick = vi.fn();
    render(<Sidebar items={[{ id: "a", label: "A", onClick }]} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: "A" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
  });

  it("expands the group that contains the active item and keeps others closed", () => {
    render(<Sidebar items={items} activeId="beta" />);
    const projects = screen.getByRole("button", { name: "Projects" });
    const admin = screen.getByRole("button", { name: "Admin" });
    expect(projects.getAttribute("aria-expanded")).toBe("true");
    expect(admin.getAttribute("aria-expanded")).toBe("false");
    const group = document.getElementById(admin.getAttribute("aria-controls")!)!;
    expect(group.hidden).toBe(true);
  });

  it("toggles groups", () => {
    render(<Sidebar items={items} />);
    const admin = screen.getByRole("button", { name: "Admin" });
    fireEvent.click(admin);
    expect(admin.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "Users" })).toBeTruthy();
    fireEvent.click(admin);
    expect(admin.getAttribute("aria-expanded")).toBe("false");
  });

  it("collapses uncontrolled and shows labels as titles", () => {
    const onCollapsedChange = vi.fn();
    const { container } = render(<Sidebar items={items} onCollapsedChange={onCollapsedChange} />);
    const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /Home/ }).getAttribute("title")).toBeNull();
    fireEvent.click(toggle);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(container.querySelector(".ds-sidebar--collapsed")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Home/ }).getAttribute("title")).toBe("Home");
    expect(screen.getByRole("button", { name: "Expand sidebar" }).getAttribute("aria-expanded")).toBe("false");
  });

  it("respects the controlled collapsed prop", () => {
    const onCollapsedChange = vi.fn();
    const { container } = render(<Sidebar items={items} collapsed onCollapsedChange={onCollapsedChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    expect(container.querySelector(".ds-sidebar--collapsed")).toBeTruthy();
  });

  it("renders header and footer slots and can hide the toggle", () => {
    render(<Sidebar items={items} header="Logo" footer="Footer" collapsible={false} />);
    expect(screen.getByText("Logo")).toBeTruthy();
    expect(screen.getByText("Footer")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Collapse sidebar" })).toBeNull();
  });
});
