import { useState } from "react";
import Switch from "./index";

export default {
  title: "Atoms/Switch",
  component: Switch,
  args: { label: "Email notifications", size: "md", disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)" };

export const Sizes = () => (
  <div style={column}>
    <Switch size="sm" label="Small" />
    <Switch size="md" label="Medium" />
  </div>
);

export const States = () => (
  <div style={column}>
    <Switch label="Off" />
    <Switch label="On" defaultChecked />
    <Switch label="Disabled" disabled />
    <Switch label="Disabled on" disabled defaultChecked />
    <Switch aria-label="Without visible label" />
  </div>
);

export const Controlled = () => {
  const [on, setOn] = useState(false);
  return <Switch label={on ? "Dark mode on" : "Dark mode off"} checked={on} onChange={(e) => setOn(e.target.checked)} />;
};
