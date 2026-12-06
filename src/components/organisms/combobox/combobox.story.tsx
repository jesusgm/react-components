import { useEffect, useState } from "react";
import Combobox, { type ComboboxOption } from "./index";

const cities: ComboboxOption[] = [
  { value: "bcn", label: "Barcelona", description: "Spain" },
  { value: "mad", label: "Madrid", description: "Spain" },
  { value: "lis", label: "Lisbon", description: "Portugal" },
  { value: "par", label: "Paris", description: "France" },
  { value: "rom", label: "Rome", description: "Italy" },
  { value: "ber", label: "Berlin", description: "Germany", disabled: true },
  { value: "ams", label: "Amsterdam", description: "Netherlands" },
  { value: "lon", label: "London", description: "United Kingdom" },
  { value: "vie", label: "Vienna", description: "Austria" },
  { value: "pra", label: "Prague", description: "Czechia" },
];

export default {
  title: "Organisms/Combobox",
  component: Combobox,
  args: { "aria-label": "Destination", options: cities, placeholder: "Search a city…", size: "md" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

export const Playground = {};

const stack = { display: "flex", flexDirection: "column" as const, gap: "var(--space-4)", alignItems: "flex-start" };

export const Controlled = () => {
  const [value, setValue] = useState<string | null>("bcn");
  return (
    <div style={stack}>
      <Combobox aria-label="Destination" options={cities} value={value} onChange={setValue} />
      <span>Value: {value ?? "null"}</span>
    </div>
  );
};

export const Multiple = () => {
  const [value, setValue] = useState<string[]>(["bcn", "lis"]);
  return (
    <div style={{ ...stack, width: 360 }}>
      <Combobox
        aria-label="Destinations"
        multiple
        fullWidth
        options={cities}
        value={value}
        onChange={setValue}
        placeholder="Add cities…"
      />
      <span>Value: {JSON.stringify(value)}</span>
    </div>
  );
};

export const Creatable = () => {
  const [options, setOptions] = useState(cities);
  const [value, setValue] = useState<string[]>([]);
  return (
    <div style={{ width: 360 }}>
      <Combobox
        aria-label="Tags"
        multiple
        fullWidth
        creatable
        options={options}
        value={value}
        onChange={setValue}
        onCreate={(text) => {
          const option = { value: text.toLowerCase(), label: text };
          setOptions((prev) => [...prev, option]);
          setValue((prev) => [...prev, option.value]);
        }}
        placeholder="Type to add…"
      />
    </div>
  );
};

/** Simulated server search: `filter={false}` and `loading` while results arrive. */
export const AsyncSearch = () => {
  const [text, setText] = useState("");
  const [results, setResults] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setResults(cities.filter((c) => c.label.toLowerCase().startsWith(text.toLowerCase())));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <Combobox
      aria-label="Destination"
      options={results}
      filter={false}
      loading={loading}
      inputValue={text}
      onInputChange={setText}
      placeholder="Search (simulated server)…"
    />
  );
};

export const States = () => (
  <div style={stack}>
    <Combobox aria-label="Small" size="sm" options={cities} placeholder="Small" />
    <Combobox aria-label="Large" size="lg" options={cities} placeholder="Large" />
    <Combobox aria-label="Invalid" invalid options={cities} placeholder="Invalid" />
    <Combobox aria-label="Disabled" disabled options={cities} defaultValue="mad" />
    <Combobox aria-label="Empty" options={[]} emptyText="No destinations available" placeholder="No options" />
  </div>
);

/** Rendered already open, to review the listbox. */
export const Open = { args: { defaultOpen: true } };
