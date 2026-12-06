import Divider from "./index";

export default {
  title: "Atoms/Divider",
  component: Divider,
  args: { orientation: "horizontal" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
  },
};

export const Playground = {};

export const Horizontal = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: 320 }}>
    <span>Above</span>
    <Divider />
    <span>Below</span>
  </div>
);

export const Vertical = () => (
  <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", height: 24 }}>
    <span>Home</span>
    <Divider orientation="vertical" />
    <span>Products</span>
    <Divider orientation="vertical" />
    <span>About</span>
  </div>
);

export const WithLabel = () => (
  <div style={{ width: 320 }}>
    <Divider>or</Divider>
  </div>
);

export const VerticalWithLabel = () => (
  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", height: 120 }}>
    <span>Sign in</span>
    <Divider orientation="vertical">or</Divider>
    <span>Create account</span>
  </div>
);
