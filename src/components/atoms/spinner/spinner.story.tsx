import Spinner from "./index";

export default {
  title: "Atoms/Spinner",
  component: Spinner,
  args: { size: "md", label: "Loading" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

export const Playground = {};

const row = { display: "flex", gap: "var(--space-4)", alignItems: "center" };

export const Sizes = () => (
  <div style={row}>
    <Spinner size="sm" />
    <Spinner size="md" />
    <Spinner size="lg" />
  </div>
);

export const InheritsColor = () => (
  <div style={{ ...row, color: "var(--color-primary)" }}>
    <Spinner /> <span>Saving changes…</span>
  </div>
);
