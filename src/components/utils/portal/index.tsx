import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface PortalProps {
  children?: ReactNode;
  /** Element to render into. Defaults to `document.body`. */
  container?: Element | null;
}

/** Renders its children into `container` (default `document.body`), after mount (SSR safe). */
function Portal({ children, container }: PortalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || typeof document === "undefined") return null;
  return createPortal(children, container ?? document.body);
}

export default Portal;
