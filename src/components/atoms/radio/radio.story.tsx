import { useState } from "react";
import Radio, { RadioGroup } from "./index";

export default {
  title: "Atoms/Radio",
  component: Radio,
  subcomponents: { RadioGroup },
  args: { label: "Standard room", value: "standard", name: "playground", invalid: false, disabled: false },
};

export const Playground = {};

export const Group = () => (
  <RadioGroup label="Room type" defaultValue="double">
    <Radio value="single" label="Single" />
    <Radio value="double" label="Double" />
    <Radio value="suite" label="Suite" />
    <Radio value="family" label="Family (sold out)" disabled />
  </RadioGroup>
);

export const Horizontal = () => (
  <RadioGroup label="Board" orientation="horizontal" defaultValue="bb">
    <Radio value="ro" label="Room only" />
    <Radio value="bb" label="Bed & breakfast" />
    <Radio value="hb" label="Half board" />
  </RadioGroup>
);

export const Controlled = () => {
  const [value, setValue] = useState("card");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <RadioGroup label="Payment method" value={value} onChange={setValue}>
        <Radio value="card" label="Card" />
        <Radio value="transfer" label="Bank transfer" />
      </RadioGroup>
      <span>Selected: {value}</span>
    </div>
  );
};

export const InvalidAndDisabled = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
    <RadioGroup label="Invalid group" invalid required>
      <Radio value="a" label="Option A" />
      <Radio value="b" label="Option B" />
    </RadioGroup>
    <RadioGroup label="Disabled group" disabled defaultValue="a">
      <Radio value="a" label="Option A" />
      <Radio value="b" label="Option B" />
    </RadioGroup>
  </div>
);
