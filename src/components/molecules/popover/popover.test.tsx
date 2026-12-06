import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Popover, { computePosition } from "./index";

afterEach(cleanup);

const vp = { width: 1000, height: 800 };
const trigger = { top: 100, left: 100, width: 100, height: 40 };
const content = { top: 0, left: 0, width: 200, height: 50 };

describe("computePosition", () => {
  it("places below, centered", () => {
    expect(computePosition(trigger, content, "bottom", 8, vp)).toEqual({ top: 148, left: 50, placement: "bottom" });
  });

  it("supports start / end alignment", () => {
    expect(computePosition(trigger, content, "bottom-start", 8, vp).left).toBe(100);
    expect(computePosition(trigger, content, "bottom-end", 8, vp).left).toBe(0);
  });

  it("places on the left and right sides", () => {
    expect(computePosition(trigger, content, "right", 4, vp)).toEqual({ top: 95, left: 204, placement: "right" });
    const left = computePosition({ ...trigger, left: 400 }, content, "left-start", 4, vp);
    expect(left).toEqual({ top: 100, left: 196, placement: "left-start" });
  });

  it("flips to the opposite side when it overflows", () => {
    const pos = computePosition({ ...trigger, top: 20 }, content, "top", 8, vp);
    expect(pos.placement).toBe("bottom");
    expect(pos.top).toBe(68);
    const nearBottom = { ...trigger, top: 770 };
    expect(computePosition(nearBottom, content, "bottom-end", 8, vp).placement).toBe("top-end");
  });

  it("does not flip when the opposite side overflows more", () => {
    const tall = { top: 0, left: 0, width: 100, height: 700 };
    expect(computePosition({ ...trigger, top: 300 }, tall, "bottom", 8, vp).placement).toBe("bottom");
  });

  it("clamps the cross axis inside the viewport", () => {
    const pos = computePosition({ ...trigger, left: 0, width: 20 }, content, "bottom", 8, vp);
    expect(pos.left).toBe(0);
    const right = computePosition({ ...trigger, left: 980, width: 20 }, content, "bottom", 8, vp);
    expect(right.left).toBe(800);
  });
});

describe("Popover", () => {
  it("toggles on trigger click and sets ARIA attributes", () => {
    render(
      <Popover trigger={<button>Open</button>} aria-label="Details">
        Hello
      </Popover>
    );
    const button = screen.getByText("Open");
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(button);
    const dialog = screen.getByRole("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(dialog.id);
    expect(dialog.textContent).toBe("Hello");

    fireEvent.click(button);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes on Escape and returns focus to the trigger", () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <input aria-label="Name" />
      </Popover>
    );
    fireEvent.click(screen.getByText("Open"));
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByText("Open"));
  });

  it("closes on click outside but not inside", () => {
    render(
      <>
        <Popover trigger={<button>Open</button>} defaultOpen>
          <span>inside</span>
        </Popover>
        <div>outside</div>
      </>
    );
    fireEvent.mouseDown(screen.getByText("inside"));
    expect(screen.queryByRole("dialog")).toBeTruthy();
    fireEvent.mouseDown(screen.getByText("outside"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("works controlled", () => {
    const onOpenChange = vi.fn();
    const Test = () => {
      const [open, setOpen] = useState(false);
      return (
        <Popover
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
          trigger={<button>Open</button>}
        >
          content
        </Popover>
      );
    };
    render(<Test />);
    fireEvent.click(screen.getByText("Open"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("keeps the trigger's own ref and onClick", () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <Popover
        trigger={
          <button ref={ref} onClick={onClick}>
            Open
          </button>
        }
      >
        content
      </Popover>
    );
    expect(ref.current).toBe(screen.getByText("Open"));
    fireEvent.click(screen.getByText("Open"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("recomputes the position on resize", () => {
    render(
      <Popover trigger={<button>Open</button>} defaultOpen>
        content
      </Popover>
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog.style.visibility).toBe("");
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    expect(dialog.getAttribute("data-placement")).toBeTruthy();
  });
});
