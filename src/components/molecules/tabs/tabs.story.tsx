import { useState } from "react";
import Tabs from "./index";

const items = [
  { id: "overview", label: "Overview", content: <p>Overview of the booking and its main details.</p> },
  { id: "rooms", label: "Rooms", content: <p>Room types, beds and occupancy.</p> },
  { id: "policies", label: "Policies", content: <p>Cancellation and payment policies.</p> },
  { id: "reviews", label: "Reviews", content: <p>What other guests said.</p>, disabled: true },
];

export default {
  title: "Molecules/Tabs",
  component: Tabs,
  args: { items, orientation: "horizontal", activation: "automatic", "aria-label": "Hotel details" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    activation: { control: "inline-radio", options: ["automatic", "manual"] },
  },
};

export const Playground = {};

export const Vertical = { args: { orientation: "vertical" } };

export const ManualActivation = { args: { activation: "manual" } };

export const WithDisabledTab = { args: { defaultValue: "rooms" } };

export const Controlled = () => {
  const [value, setValue] = useState("rooms");
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <Tabs items={items} value={value} onChange={setValue} aria-label="Hotel details" />
      <span>Selected: {value}</span>
    </div>
  );
};
