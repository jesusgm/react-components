import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Link from "./index";

afterEach(cleanup);

describe("Link", () => {
  it("renders an anchor with href and variant class", () => {
    render(
      <Link href="/docs" variant="subtle">
        Docs
      </Link>,
    );
    const a = screen.getByRole("link", { name: "Docs" });
    expect(a.getAttribute("href")).toBe("/docs");
    expect(a.className).toContain("ds-link--subtle");
    expect(a.getAttribute("target")).toBeNull();
  });

  it("adds target, rel and hidden text when external", () => {
    render(
      <Link href="https://example.com" external>
        Example
      </Link>,
    );
    const a = screen.getByRole("link");
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.textContent).toBe("Example (opens in a new tab)");
  });

  it("allows overriding the external label", () => {
    render(
      <Link href="https://example.com" external externalLabel=" (new window)">
        Example
      </Link>,
    );
    expect(screen.getByRole("link").textContent).toBe("Example (new window)");
  });

  it("keeps custom target and rel when not external", () => {
    render(
      <Link href="/x" target="_self" rel="nofollow">
        X
      </Link>,
    );
    const a = screen.getByRole("link");
    expect(a.getAttribute("target")).toBe("_self");
    expect(a.getAttribute("rel")).toBe("nofollow");
  });
});
