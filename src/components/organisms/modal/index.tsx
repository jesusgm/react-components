import { DialogBase, type DialogBaseProps } from "./dialog-base";
import "./styles.css";

export type ModalSize = "sm" | "md" | "lg" | "full";

export interface ModalProps extends DialogBaseProps {
  /** Whether the modal is shown */
  open: boolean;
  /** Called when the modal asks to close (close button, overlay click or Escape) */
  onClose: () => void;
  /** Maximum width of the dialog; `full` covers the viewport */
  size?: ModalSize;
}

/** Modal dialog: rendered in a portal over an overlay, with focus trap and body scroll lock. */
function Modal({ size = "md", ...rest }: ModalProps) {
  return <DialogBase name="modal" modifiers={[`ds-modal--${size}`]} {...rest} />;
}

export default Modal;
