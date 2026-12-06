import Textarea from "./index";

export default {
  title: "Atoms/Textarea",
  component: Textarea,
  args: {
    placeholder: "Write a comment…",
    "aria-label": "Comment",
    invalid: false,
    disabled: false,
    autoResize: false,
    resize: "vertical",
  },
  argTypes: {
    resize: { control: "inline-radio", options: ["none", "vertical", "both"] },
  },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)", maxWidth: 400 };

export const States = () => (
  <div style={column}>
    <Textarea placeholder="Invalid" invalid aria-label="Invalid" />
    <Textarea placeholder="Disabled" disabled aria-label="Disabled" />
  </div>
);

export const Resize = () => (
  <div style={column}>
    <Textarea resize="none" placeholder="resize: none" aria-label="No resize" />
    <Textarea resize="vertical" placeholder="resize: vertical" aria-label="Vertical resize" />
    <Textarea resize="both" placeholder="resize: both" aria-label="Free resize" />
  </div>
);

export const AutoResize = () => (
  <div style={column}>
    <Textarea autoResize rows={2} fullWidth placeholder="Type several lines; the field grows with the content" aria-label="Auto resize" />
  </div>
);
