import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import Skeleton from "./index";

afterEach(cleanup);

describe("Skeleton", () => {
  it("is hidden from assistive technology", () => {
    const { container } = render(<Skeleton />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toContain("ds-skeleton--text");
  });

  it("applies width and height (numbers as px)", () => {
    const { container } = render(<Skeleton variant="rect" width={200} height="3rem" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.width).toBe("200px");
    expect(el.style.height).toBe("3rem");
  });

  it("uses width as height for circles", () => {
    const { container } = render(<Skeleton variant="circle" width={40} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.height).toBe("40px");
    expect(el.className).toContain("ds-skeleton--circle");
  });

  it("renders N lines with a shorter last line", () => {
    const { container } = render(<Skeleton lines={3} />);
    const group = container.firstElementChild as HTMLElement;
    expect(group.getAttribute("aria-hidden")).toBe("true");
    const lines = group.querySelectorAll(".ds-skeleton");
    expect(lines.length).toBe(3);
    expect(lines[2].className).toContain("ds-skeleton--last");
    expect(lines[0].className).not.toContain("ds-skeleton--last");
  });
});
