import React from "react";
import Button from "./index";

export default {
  title: "Atoms/Button",
  component: Button,
  args: { children: "Button", variant: "primary", size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

export const Playground = {};

const row = { display: "flex", gap: "var(--space-2)", alignItems: "center", flexWrap: "wrap" };

export const Variants = () => (
  <div style={row}>
    <Button variant="primary">Primary</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="danger">Danger</Button>
    <Button variant="primary" disabled>
      Disabled
    </Button>
  </div>
);

export const Sizes = () => (
  <div style={row}>
    <Button variant="primary" size="sm">
      Small
    </Button>
    <Button variant="primary" size="md">
      Medium
    </Button>
    <Button variant="primary" size="lg">
      Large
    </Button>
  </div>
);

export const FullWidth = () => (
  <Button variant="primary" fullWidth>
    Full width
  </Button>
);
