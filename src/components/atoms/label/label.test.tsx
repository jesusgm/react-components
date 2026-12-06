import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Label from "./index";

afterEach(cleanup);

describe("Label", () => {
  it("renders a label associated with its control", () => {
    render(
      <>
        <Label htmlFor="x">Name</Label>
        <input id="x" />
      </>
    );
    expect(screen.getByLabelText("Name").tagName).toBe("INPUT");
  });

  it("shows an aria-hidden required marker", () => {
    const { container } = render(<Label required>Name</Label>);
    const marker = container.querySelector(".ds-label__required");
    expect(marker?.textContent).toBe("*");
    expect(marker?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not render the marker by default and applies disabled class", () => {
    const { container } = render(<Label disabled className="extra">Name</Label>);
    expect(container.querySelector(".ds-label__required")).toBeNull();
    const label = container.querySelector("label")!;
    expect(label.className).toContain("ds-label--disabled");
    expect(label.className).toContain("extra");
  });
});
