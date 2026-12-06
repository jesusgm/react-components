import { useState } from "react";
import NumberStepper from "./index";

export default {
  title: "Molecules/Number Stepper",
  component: NumberStepper,
  args: { defaultValue: 2, min: 1, max: 10, step: 1, size: "md", disabled: false, invalid: false, "aria-label": "Guests" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};

export const Playground = {};

const row = { display: "flex", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" as const };

export const Sizes = () => (
  <div style={row}>
    <NumberStepper aria-label="Small" size="sm" defaultValue={1} />
    <NumberStepper aria-label="Medium" size="md" defaultValue={1} />
    <NumberStepper aria-label="Large" size="lg" defaultValue={1} />
  </div>
);

export const Decimals = () => <NumberStepper aria-label="Price" defaultValue={9.99} step={0.5} precision={2} min={0} />;

export const Controlled = () => {
  const [value, setValue] = useState<number | null>(3);
  return (
    <div style={row}>
      <NumberStepper aria-label="Rooms" value={value} onChange={setValue} min={0} max={5} />
      <span>Value: {value === null ? "empty" : value}</span>
    </div>
  );
};

export const States = () => (
  <div style={row}>
    <NumberStepper aria-label="Invalid" defaultValue={0} invalid />
    <NumberStepper aria-label="Disabled" defaultValue={4} disabled />
  </div>
);
