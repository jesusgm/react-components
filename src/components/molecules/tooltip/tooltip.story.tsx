import Button from "../../atoms/button";
import Tooltip from "./index";

export default {
  title: "Molecules/Tooltip",
  component: Tooltip,
  args: { content: "Save your changes", placement: "top", delay: 300 },
  argTypes: {
    placement: {
      control: "select",
      options: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "right"],
    },
  },
};

const center = { display: "flex", justifyContent: "center", gap: "var(--space-4)", padding: "var(--space-16)" };

export const Playground = (args: { content: string; placement: "top"; delay: number }) => (
  <div style={center}>
    <Tooltip {...args}>
      <Button variant="primary">Hover or focus me</Button>
    </Tooltip>
  </div>
);

export const Placements = () => (
  <div style={center}>
    {(["top", "right", "bottom", "left"] as const).map((p) => (
      <Tooltip key={p} content={`Tooltip on ${p}`} placement={p}>
        <Button>{p}</Button>
      </Tooltip>
    ))}
  </div>
);

export const IconButton = () => (
  <div style={center}>
    <Tooltip content="Delete" delay={0}>
      <Button iconOnly variant="ghost" aria-label="Delete">
        ✕
      </Button>
    </Tooltip>
  </div>
);

/** Rendered already open, to review the tooltip bubble. */
export const Open = () => (
  <div style={center}>
    <Tooltip content="Save your changes" defaultOpen>
      <Button variant="primary">Save</Button>
    </Tooltip>
  </div>
);
