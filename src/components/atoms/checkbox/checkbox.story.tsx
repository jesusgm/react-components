import { useState } from "react";
import Checkbox from "./index";

export default {
  title: "Atoms/Checkbox",
  component: Checkbox,
  args: { label: "Accept the terms and conditions", indeterminate: false, invalid: false, disabled: false },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)" };

export const States = () => (
  <div style={column}>
    <Checkbox label="Unchecked" />
    <Checkbox label="Checked" defaultChecked />
    <Checkbox label="Indeterminate" indeterminate />
    <Checkbox label="Invalid" invalid />
    <Checkbox label="Disabled" disabled />
    <Checkbox label="Disabled and checked" disabled defaultChecked />
    <Checkbox aria-label="Without visible label" />
  </div>
);

export const SelectAll = () => {
  const options = ["Breakfast", "Parking", "Late checkout"];
  const [selected, setSelected] = useState<string[]>(["Parking"]);
  const all = selected.length === options.length;
  const some = selected.length > 0 && !all;
  return (
    <div style={column}>
      <Checkbox
        label="Select all"
        checked={all}
        indeterminate={some}
        onChange={() => setSelected(all ? [] : options)}
      />
      <div style={{ ...column, paddingLeft: "var(--space-6)" }}>
        {options.map((option) => (
          <Checkbox
            key={option}
            label={option}
            checked={selected.includes(option)}
            onChange={(e) =>
              setSelected((prev) => (e.target.checked ? [...prev, option] : prev.filter((o) => o !== option)))
            }
          />
        ))}
      </div>
    </div>
  );
};
