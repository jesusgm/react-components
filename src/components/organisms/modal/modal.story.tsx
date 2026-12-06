import { useRef, useState } from "react";
import Button from "../../atoms/button";
import Modal, { type ModalProps } from "./index";

export default {
  title: "Organisms/Modal",
  component: Modal,
  args: {
    title: "Delete project",
    description: "This action cannot be undone.",
    size: "md",
    closeOnOverlayClick: true,
    closeOnEsc: true,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg", "full"] },
  },
};

type StoryArgs = Omit<ModalProps, "open" | "onClose">;

export const Playground = (args: StoryArgs) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        Open modal
      </Button>
      <Modal
        {...args}
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </>
        }
      >
        <p>All files, settings and history of this project will be removed permanently.</p>
      </Modal>
    </>
  );
};

export const Sizes = () => {
  const [size, setSize] = useState<ModalProps["size"] | null>(null);
  return (
    <div style={{ display: "flex", gap: "var(--space-2)" }}>
      {(["sm", "md", "lg", "full"] as const).map((s) => (
        <Button key={s} onClick={() => setSize(s)}>
          {s}
        </Button>
      ))}
      <Modal open={size !== null} onClose={() => setSize(null)} size={size ?? "md"} title={`Size: ${size}`}>
        <p>Modal content.</p>
      </Modal>
    </div>
  );
};

export const InitialFocus = () => {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Rename file"
        initialFocusRef={inputRef}
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            Save
          </Button>
        }
      >
        <label style={{ display: "grid", gap: "var(--space-2)" }}>
          File name
          <input ref={inputRef} defaultValue="report.pdf" />
        </label>
      </Modal>
    </>
  );
};

export const NonDismissable = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnOverlayClick={false}
        closeOnEsc={false}
        title="Terms of service"
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            Accept
          </Button>
        }
      >
        <p>Overlay clicks and Escape are ignored; use the buttons to close.</p>
      </Modal>
    </>
  );
};

/** Rendered already open, to review the open state (overlay, focus, footer). */
export const Open = (args: StoryArgs) => (
  <Modal
    {...args}
    open
    onClose={() => {}}
    footer={
      <>
        <Button>Cancel</Button>
        <Button variant="danger">Delete</Button>
      </>
    }
  >
    <p>All the files in this project will be permanently removed.</p>
  </Modal>
);
