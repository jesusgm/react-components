import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Slider from "./index";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const images = ["a.jpg", { src: "b.jpg", alt: "Beach" }, "c.jpg"];

const slides = () => screen.getAllByRole("group", { hidden: true });
const activeLabel = () => slides().find((s) => !s.hasAttribute("aria-hidden"))?.getAttribute("aria-label");

describe("Slider", () => {
  it("renders a labelled carousel with one group per slide", () => {
    render(<Slider images={images} />);
    const region = screen.getByRole("region", { name: "Image carousel" });
    expect(region.getAttribute("aria-roledescription")).toBe("carousel");
    expect(slides().length).toBe(3);
    expect(activeLabel()).toBe("1 of 3");
    expect(screen.getByAltText("Beach")).toBeTruthy();
  });

  it("navigates with the arrows and loops around", () => {
    const onChange = vi.fn();
    render(<Slider images={images} arrows onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(activeLabel()).toBe("3 of 3");
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(activeLabel()).toBe("1 of 3");
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it("disables the arrows at the ends when loop is false", () => {
    render(<Slider images={images} arrows loop={false} />);
    expect(screen.getByRole("button", { name: "Previous slide" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByRole("button", { name: "Next slide" }).hasAttribute("disabled")).toBe(true);
  });

  it("jumps with the dots and marks the current one", () => {
    render(<Slider images={images} dots />);
    fireEvent.click(screen.getByRole("button", { name: "Go to slide 2" }));
    expect(activeLabel()).toBe("2 of 3");
    expect(screen.getByRole("button", { name: "Go to slide 2" }).getAttribute("aria-current")).toBe("true");
  });

  it("supports the keyboard", () => {
    render(<Slider images={images} />);
    const region = screen.getByRole("region");
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(activeLabel()).toBe("2 of 3");
    fireEvent.keyDown(region, { key: "End" });
    expect(activeLabel()).toBe("3 of 3");
    fireEvent.keyDown(region, { key: "Home" });
    expect(activeLabel()).toBe("1 of 3");
  });

  it("works controlled", () => {
    const onChange = vi.fn();
    render(<Slider images={images} arrows index={1} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onChange).toHaveBeenCalledWith(2);
    expect(activeLabel()).toBe("2 of 3");
  });

  it("auto-rotates, and the pause button stops it", () => {
    vi.useFakeTimers();
    render(<Slider images={images} autoSlideSeconds={2} />);
    act(() => vi.advanceTimersByTime(2000));
    expect(activeLabel()).toBe("2 of 3");
    fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
    act(() => vi.advanceTimersByTime(6000));
    expect(activeLabel()).toBe("2 of 3");
    expect(screen.getByRole("button", { name: "Start slideshow" })).toBeTruthy();
  });

  it("pauses while hovered", () => {
    vi.useFakeTimers();
    render(<Slider images={images} autoSlideSeconds={1} />);
    fireEvent.mouseEnter(screen.getByRole("region"));
    act(() => vi.advanceTimersByTime(3000));
    expect(activeLabel()).toBe("1 of 3");
  });

  it("accepts custom labels, className and rest props", () => {
    render(
      <Slider
        images={images}
        arrows
        className="custom"
        data-testid="slider"
        labels={{ carousel: "Hotel photos", next: "Siguiente" }}
      />
    );
    const region = screen.getByRole("region", { name: "Hotel photos" });
    expect(region.className).toContain("custom");
    expect(region.getAttribute("data-testid")).toBe("slider");
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeTruthy();
  });
});
