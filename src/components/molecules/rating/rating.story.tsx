import { useState } from "react";
import Rating from "./index";

export default {
  title: "Molecules/Rating",
  component: Rating,
  args: { defaultValue: 3, max: 5, allowHalf: false, readOnly: false, disabled: false, clearable: true, size: "md", label: "Hotel rating" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};

export const Playground = {};

const stack = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)", alignItems: "flex-start" };

export const Sizes = () => (
  <div style={stack}>
    <Rating label="Small" size="sm" defaultValue={4} />
    <Rating label="Medium" size="md" defaultValue={4} />
    <Rating label="Large" size="lg" defaultValue={4} />
  </div>
);

export const HalfStars = () => <Rating label="Rating" allowHalf defaultValue={3.5} />;

export const ReadOnly = () => <Rating readOnly value={4.5} />;

export const Controlled = () => {
  const [value, setValue] = useState(2);
  return (
    <div style={stack}>
      <Rating label="Your rating" value={value} onChange={setValue} max={10} />
      <span>Value: {value}</span>
    </div>
  );
};

export const Disabled = () => <Rating label="Rating" defaultValue={2} disabled />;
