import { useState } from "react";
import Accordion from "./index";

const items = [
  { id: "cancel", title: "Can I cancel my booking?", content: "Yes, free of charge until 48 hours before check-in." },
  { id: "pay", title: "When will I be charged?", content: "You will be charged at the moment of booking." },
  { id: "pets", title: "Are pets allowed?", content: "It depends on the hotel; check its policies." },
  { id: "legacy", title: "Legacy question (disabled)", content: "Hidden", disabled: true },
];

export default {
  title: "Molecules/Accordion",
  component: Accordion,
  args: { items, multiple: false },
};

export const Playground = {};

export const Multiple = { args: { multiple: true, defaultValue: ["cancel", "pay"] } };

export const Controlled = () => {
  const [value, setValue] = useState<string[]>(["pay"]);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <Accordion items={items} value={value} onChange={setValue} multiple />
      <span>Open: {value.join(", ") || "none"}</span>
    </div>
  );
};
