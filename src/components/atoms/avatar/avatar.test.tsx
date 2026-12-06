import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Avatar, { getInitials } from "./index";

afterEach(cleanup);

describe("getInitials", () => {
  it("computes initials", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("grace brewster hopper")).toBe("GH");
    expect(getInitials("Linus")).toBe("L");
    expect(getInitials("  ")).toBe("");
    expect(getInitials()).toBe("");
  });
});

describe("Avatar", () => {
  it("renders the image with alt text", () => {
    render(<Avatar src="/a.png" alt="Ada" />);
    const img = screen.getByRole("img");
    expect(img.tagName).toBe("IMG");
    expect(img.getAttribute("alt")).toBe("Ada");
  });

  it("uses name as alt when alt is missing", () => {
    render(<Avatar src="/a.png" name="Ada Lovelace" />);
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Ada Lovelace");
  });

  it("renders initials with role img and aria-label when there is no src", () => {
    render(<Avatar name="Ada Lovelace" />);
    const el = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(el.tagName).toBe("SPAN");
    expect(el.textContent).toBe("AL");
  });

  it("falls back to initials when the image fails", () => {
    const { container } = render(<Avatar src="/broken.png" name="Alan Turing" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Alan Turing" }).textContent).toBe("AT");
  });

  it("resets the error state when src changes", () => {
    const { container, rerender } = render(<Avatar src="/broken.png" name="Alan Turing" />);
    fireEvent.error(container.querySelector("img")!);
    rerender(<Avatar src="/ok.png" name="Alan Turing" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/ok.png");
  });

  it("applies size and shape classes", () => {
    render(<Avatar name="A B" size="xl" shape="square" />);
    const el = screen.getByRole("img");
    expect(el.className).toContain("ds-avatar--xl");
    expect(el.className).toContain("ds-avatar--square");
  });
});
