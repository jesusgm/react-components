import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ProgressBar from "./index";

afterEach(cleanup);

describe("ProgressBar", () => {
  it("exposes value, min and max", () => {
    render(<ProgressBar value={30} label="Upload" />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar.getAttribute("aria-valuenow")).toBe("30");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
  });

  it("supports a custom max and clamps the value", () => {
    render(<ProgressBar value={15} max={10} label="Steps" showValue />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuemax")).toBe("10");
    expect(bar.getAttribute("aria-valuenow")).toBe("10");
    expect(screen.getByText("100%")).toBeTruthy();
  });

  it("omits aria-valuenow when indeterminate", () => {
    render(<ProgressBar indeterminate label="Loading" />);
    const bar = screen.getByRole("progressbar");
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.className).toContain("ds-progress__track--indeterminate");
  });

  it("shows the label visibly and references it", () => {
    render(<ProgressBar value={50} label="Uploading" showLabel />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    const labelId = bar.getAttribute("aria-labelledby");
    expect(labelId).toBeTruthy();
    expect(document.getElementById(labelId!)?.textContent).toBe("Uploading");
  });

  it("does not show the label visibly by default", () => {
    render(<ProgressBar value={50} label="Hidden" />);
    expect(screen.queryByText("Hidden")).toBeNull();
    expect(screen.getByRole("progressbar").getAttribute("aria-label")).toBe("Hidden");
  });

  it("shows the percentage with showValue", () => {
    render(<ProgressBar value={1} max={3} showValue label="Steps" />);
    expect(screen.getByText("33%")).toBeTruthy();
  });
});
