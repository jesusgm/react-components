import { DialogBase, type DialogBaseProps } from "../modal/dialog-base";
import "./styles.css";

export type DrawerSide = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg";

export interface DrawerProps extends DialogBaseProps {
  /** Whether the drawer is shown */
  open: boolean;
  /** Called when the drawer asks to close (close button, overlay click or Escape) */
  onClose: () => void;
  /** Edge of the viewport the drawer slides in from */
  side?: DrawerSide;
  /** Width (left / right) or height (top / bottom) of the panel */
  size?: DrawerSize;
}

/** Panel that slides in from an edge of the viewport, with the same dialog semantics as Modal. */
function Drawer({ side = "right", size = "md", ...rest }: DrawerProps) {
  return <DialogBase name="drawer" modifiers={[`ds-drawer--${side}`, `ds-drawer--${size}`]} {...rest} />;
}

export default Drawer;
