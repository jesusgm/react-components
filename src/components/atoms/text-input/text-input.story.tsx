import TextInput from "./index";

export default {
  title: "Atoms/Text Input",
  component: TextInput,
  args: { placeholder: "Type something…", size: "md", invalid: false, disabled: false, fullWidth: false, "aria-label": "Example" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)", maxWidth: 320 };

export const Sizes = () => (
  <div style={column}>
    <TextInput size="sm" placeholder="Small" aria-label="Small" />
    <TextInput size="md" placeholder="Medium" aria-label="Medium" />
    <TextInput size="lg" placeholder="Large" aria-label="Large" />
  </div>
);

export const States = () => (
  <div style={column}>
    <TextInput placeholder="Invalid" invalid aria-label="Invalid" />
    <TextInput placeholder="Disabled" disabled aria-label="Disabled" />
    <TextInput defaultValue="Read only" readOnly aria-label="Read only" />
  </div>
);

export const WithIcons = () => (
  <div style={column}>
    <TextInput startIcon={<span>🔍</span>} placeholder="Search" type="search" aria-label="Search" />
    <TextInput endIcon={<span>€</span>} placeholder="Amount" inputMode="decimal" aria-label="Amount" />
  </div>
);

export const FullWidth = () => <TextInput fullWidth placeholder="Full width" aria-label="Full width" />;
