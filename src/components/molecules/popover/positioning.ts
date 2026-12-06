import { useCallback, useLayoutEffect, useState, version, type ReactElement, type Ref, type RefCallback } from "react";

export type PlacementSide = "top" | "bottom" | "left" | "right";
export type PlacementAlign = "start" | "end";
export type Placement = PlacementSide | `${PlacementSide}-${PlacementAlign}`;

/** Minimal rectangle shape (a `DOMRect` works). */
export interface RectLike {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ComputedPosition {
  /** Viewport-relative top (for `position: fixed`) */
  top: number;
  /** Viewport-relative left (for `position: fixed`) */
  left: number;
  /** Final placement, after flipping */
  placement: Placement;
}

const OPPOSITE: Record<PlacementSide, PlacementSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

function place(t: RectLike, c: RectLike, side: PlacementSide, align: PlacementAlign | undefined, offset: number) {
  let top = 0;
  let left = 0;
  if (side === "top" || side === "bottom") {
    top = side === "top" ? t.top - c.height - offset : t.top + t.height + offset;
    left =
      align === "start" ? t.left : align === "end" ? t.left + t.width - c.width : t.left + (t.width - c.width) / 2;
  } else {
    left = side === "left" ? t.left - c.width - offset : t.left + t.width + offset;
    top = align === "start" ? t.top : align === "end" ? t.top + t.height - c.height : t.top + (t.height - c.height) / 2;
  }
  return { top, left };
}

/** How many pixels the content overflows the viewport along the main axis of `side`. */
function mainOverflow(pos: { top: number; left: number }, c: RectLike, side: PlacementSide, vp: ViewportSize) {
  switch (side) {
    case "top":
      return Math.max(0, -pos.top);
    case "bottom":
      return Math.max(0, pos.top + c.height - vp.height);
    case "left":
      return Math.max(0, -pos.left);
    case "right":
      return Math.max(0, pos.left + c.width - vp.width);
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/**
 * Computes the viewport-relative position of floating content next to a trigger.
 * Flips to the opposite side when the content overflows the viewport on the main axis
 * (and the opposite side overflows less), then clamps the cross axis inside the viewport.
 */
export function computePosition(
  triggerRect: RectLike,
  contentRect: RectLike,
  placement: Placement,
  offset: number,
  viewport: ViewportSize
): ComputedPosition {
  const [rawSide, align] = placement.split("-") as [PlacementSide, PlacementAlign | undefined];
  let side = rawSide;
  let pos = place(triggerRect, contentRect, side, align, offset);
  const overflow = mainOverflow(pos, contentRect, side, viewport);
  if (overflow > 0) {
    const flipped = OPPOSITE[side];
    const flippedPos = place(triggerRect, contentRect, flipped, align, offset);
    if (mainOverflow(flippedPos, contentRect, flipped, viewport) < overflow) {
      side = flipped;
      pos = flippedPos;
    }
  }
  if (side === "top" || side === "bottom") {
    pos.left = clamp(pos.left, 0, viewport.width - contentRect.width);
  } else {
    pos.top = clamp(pos.top, 0, viewport.height - contentRect.height);
  }
  return { top: pos.top, left: pos.left, placement: (align ? `${side}-${align}` : side) as Placement };
}

/**
 * Keeps floating content positioned next to its trigger while `open`.
 * Recomputes on open, on scroll (any scroll container) and on resize.
 */
export function useFloatingPosition(
  triggerRef: { current: HTMLElement | null },
  content: HTMLElement | null,
  open: boolean,
  placement: Placement,
  offset: number
) {
  const [position, setPosition] = useState<ComputedPosition | null>(null);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || !content) return;
    setPosition(
      computePosition(trigger.getBoundingClientRect(), content.getBoundingClientRect(), placement, offset, {
        width: window.innerWidth,
        height: window.innerHeight,
      })
    );
  }, [triggerRef, content, placement, offset]);

  useLayoutEffect(() => {
    if (!open || !content) {
      setPosition(null);
      return;
    }
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, content, update]);

  return position;
}

const REACT_MAJOR = parseInt(version, 10);

/** Reads the ref of a React element in both React 18 (`element.ref`) and 19 (`element.props.ref`). */
export function getElementRef(element: ReactElement): Ref<unknown> | undefined {
  if (REACT_MAJOR >= 19) {
    return (element.props as { ref?: Ref<unknown> } | null)?.ref ?? undefined;
  }
  return (element as unknown as { ref?: Ref<unknown> }).ref ?? undefined;
}

/** Combines several refs (callback or object refs) into one callback ref. */
export function mergeRefs<T>(...refs: Array<Ref<T> | Ref<unknown> | undefined>): RefCallback<T> {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref && typeof ref === "object") (ref as { current: unknown }).current = node;
    }
  };
}
