import Select from "./index";

const options = [
  { value: "es", label: "Spain" },
  { value: "fr", label: "France" },
  { value: "it", label: "Italy" },
  { value: "pt", label: "Portugal", disabled: true },
];

export default {
  title: "Molecules/Select",
  component: Select,
  args: { options, placeholder: "Choose a country", size: "md", invalid: false, disabled: false, fullWidth: false, "aria-label": "Country" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};

export const Playground = {};

const row = { display: "flex", gap: "var(--space-2)", alignItems: "center", flexWrap: "wrap" as const };

export const Sizes = () => (
  <div style={row}>
    <Select aria-label="Small" size="sm" options={options} defaultValue="es" />
    <Select aria-label="Medium" size="md" options={options} defaultValue="es" />
    <Select aria-label="Large" size="lg" options={options} defaultValue="es" />
  </div>
);

export const States = () => (
  <div style={row}>
    <Select aria-label="Invalid" options={options} placeholder="Invalid" invalid />
    <Select aria-label="Disabled" options={options} defaultValue="fr" disabled />
  </div>
);

export const OptionChildren = () => (
  <Select aria-label="Room type" defaultValue="double">
    <optgroup label="Standard">
      <option value="single">Single</option>
      <option value="double">Double</option>
    </optgroup>
    <optgroup label="Premium">
      <option value="suite">Suite</option>
    </optgroup>
  </Select>
);

export const FullWidth = () => <Select aria-label="Country" options={options} placeholder="Choose a country" fullWidth />;
