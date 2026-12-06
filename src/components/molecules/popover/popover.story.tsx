import { useState } from "react";
import Button from "../../atoms/button";
import Popover from "./index";

export default {
  title: "Molecules/Popover",
  component: Popover,
  args: { placement: "bottom", offset: 8 },
  argTypes: {
    placement: {
      control: "select",
      options: [
        "top", "top-start", "top-end",
        "bottom", "bottom-start", "bottom-end",
        "left", "left-start", "left-end",
        "right", "right-start", "right-end",
      ],
    },
  },
};

const center = { display: "flex", justifyContent: "center", padding: "var(--space-16)" };

export const Playground = (args: { placement: "bottom"; offset: number }) => (
  <div style={center}>
    <Popover {...args} trigger={<Button variant="primary">Open popover</Button>} aria-label="Details">
      <p style={{ margin: 0 }}>Popover content. Press Escape or click outside to close.</p>
    </Popover>
  </div>
);

export const Placements = () => (
  <div style={{ ...center, gap: "var(--space-4)", flexWrap: "wrap" }}>
    {(["top", "right", "bottom", "left", "bottom-start", "bottom-end"] as const).map((p) => (
      <Popover key={p} placement={p} trigger={<Button>{p}</Button>} aria-label={p}>
        Placement: {p}
      </Popover>
    ))}
  </div>
);

export const WithForm = () => (
  <div style={center}>
    <Popover trigger={<Button>Rename</Button>} aria-label="Rename file">
      <label style={{ display: "grid", gap: "var(--space-2)" }}>
        New name
        <input defaultValue="report.pdf" />
      </label>
    </Popover>
  </div>
);

export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <div style={center}>
      <Popover open={open} onOpenChange={setOpen} trigger={<Button>Controlled ({open ? "open" : "closed"})</Button>}>
        <Button size="sm" onClick={() => setOpen(false)}>
          Close
        </Button>
      </Popover>
    </div>
  );
};

/** Rendered already open, to review the floating panel. */
export const Open = () => (
  <div style={center}>
    <Popover defaultOpen trigger={<Button variant="primary">Open popover</Button>} aria-label="Details">
      <p style={{ margin: 0 }}>Popover content. Press Escape or click outside to close.</p>
    </Popover>
  </div>
);
