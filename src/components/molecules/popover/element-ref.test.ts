/**
 * getElementRef must read the trigger's ref from `element.props.ref` in React 19
 * and from `element.ref` in React 18. Only React 19 is installed, so React 18 is simulated
 * by mocking `version` and re-importing the module.
 */
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("react");
  vi.resetModules();
});

async function loadWithReactVersion(version: string) {
  vi.resetModules();
  vi.doMock("react", async (importOriginal) => ({ ...(await importOriginal<typeof import("react")>()), version }));
  return import("./positioning");
}

describe("getElementRef", () => {
  it("reads props.ref in React 19", async () => {
    const { getElementRef } = await loadWithReactVersion("19.1.0");
    const ref = createRef<HTMLButtonElement>();
    const element = { type: "button", props: { ref }, key: null } as never;
    expect(getElementRef(element)).toBe(ref);
  });

  it("reads element.ref in React 18 (and ignores props)", async () => {
    const { getElementRef } = await loadWithReactVersion("18.3.1");
    const ref = createRef<HTMLButtonElement>();
    const element = { type: "button", props: {}, key: null, ref } as never;
    expect(getElementRef(element)).toBe(ref);
  });

  it("returns undefined when the element has no ref", async () => {
    const { getElementRef } = await loadWithReactVersion("18.3.1");
    expect(getElementRef({ type: "button", props: {}, key: null, ref: null } as never)).toBeUndefined();
  });
});

describe("mergeRefs", () => {
  it("assigns object and callback refs", async () => {
    const { mergeRefs } = await import("./positioning");
    const objectRef = createRef<HTMLDivElement>();
    const callback = vi.fn();
    const node = document.createElement("div");
    mergeRefs<HTMLDivElement>(objectRef, callback, undefined)(node);
    expect(objectRef.current).toBe(node);
    expect(callback).toHaveBeenCalledWith(node);
  });
});
