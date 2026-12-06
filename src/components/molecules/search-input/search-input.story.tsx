import { useState } from "react";
import SearchInput from "./index";

export default {
  title: "Molecules/Search Input",
  component: SearchInput,
  args: { placeholder: "Search hotels", size: "md", loading: false, disabled: false, "aria-label": "Search hotels" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};

export const Playground = {};

const stack = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)", maxWidth: 360 };

export const Sizes = () => (
  <div style={stack}>
    <SearchInput aria-label="Small" size="sm" defaultValue="Small" />
    <SearchInput aria-label="Medium" size="md" defaultValue="Medium" />
    <SearchInput aria-label="Large" size="lg" defaultValue="Large" />
  </div>
);

export const Loading = () => <SearchInput aria-label="Search" defaultValue="Barcelona" loading />;

export const Debounced = () => {
  const [query, setQuery] = useState("");
  return (
    <div style={stack}>
      <SearchInput aria-label="Search" placeholder="Type to search…" debounce={400} onSearch={setQuery} fullWidth />
      <span>Searched for: “{query}”</span>
    </div>
  );
};
