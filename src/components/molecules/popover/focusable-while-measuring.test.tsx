/**
 * Regression: Popover and DropdownMenu move focus into their panel as soon as it mounts, before the
 * first measurement. Real browsers refuse to focus `visibility: hidden` elements (jsdom does not), so
 * the unmeasured panel must be hidden with opacity instead.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import DropdownMenu from "../dropdown-menu";
import Popover from "./index";

afterEach(cleanup);

it("never hides the Popover panel with visibility", () => {
  render(
    <Popover trigger={<button>More</button>} defaultOpen aria-label="Details">
      <button>Inside</button>
    </Popover>
  );
  const panel = screen.getByRole("dialog");
  expect(panel.style.visibility).not.toBe("hidden");
});

it("never hides the DropdownMenu panel with visibility", () => {
  render(<DropdownMenu trigger={<button>Actions</button>} items={[{ id: "a", label: "A" }]} defaultOpen />);
  expect(screen.getByRole("menu").style.visibility).not.toBe("hidden");
});
