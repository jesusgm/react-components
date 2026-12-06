import Badge from "./index";

export default {
  title: "Atoms/Badge",
  component: Badge,
  args: { children: "Badge", variant: "primary", size: "md", dot: false },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["neutral", "primary", "success", "warning", "danger", "info"],
    },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
};

export const Playground = {};

const row = { display: "flex", gap: "var(--space-2)", alignItems: "center", flexWrap: "wrap" };

export const Variants = () => (
  <div style={row}>
    <Badge variant="neutral">Neutral</Badge>
    <Badge variant="primary">Primary</Badge>
    <Badge variant="success">Success</Badge>
    <Badge variant="warning">Warning</Badge>
    <Badge variant="danger">Danger</Badge>
    <Badge variant="info">Info</Badge>
  </div>
);

export const Sizes = () => (
  <div style={row}>
    <Badge size="sm">Small</Badge>
    <Badge size="md">Medium</Badge>
  </div>
);

export const WithDot = () => (
  <div style={row}>
    <Badge variant="success" dot>
      Online
    </Badge>
    <Badge variant="danger" dot>
      Offline
    </Badge>
  </div>
);

export const Removable = () => (
  <div style={row}>
    <Badge variant="primary" onRemove={() => {}}>
      React
    </Badge>
    <Badge variant="neutral" onRemove={() => {}} removeLabel="Remove filter TypeScript">
      TypeScript
    </Badge>
  </div>
);
