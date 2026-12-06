import Skeleton from "./index";

export default {
  title: "Atoms/Skeleton",
  component: Skeleton,
  args: { variant: "text", lines: 3, width: 320 },
  argTypes: {
    variant: { control: "inline-radio", options: ["text", "rect", "circle"] },
  },
};

export const Playground = {};

export const Variants = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: 320 }}>
    <Skeleton variant="text" />
    <Skeleton variant="text" lines={3} />
    <Skeleton variant="rect" height={120} />
    <Skeleton variant="circle" width={48} />
  </div>
);

export const CardPlaceholder = () => (
  <div style={{ display: "flex", gap: "var(--space-3)", width: 360 }}>
    <Skeleton variant="circle" width={40} />
    <div style={{ flex: 1 }}>
      <Skeleton variant="text" lines={2} />
    </div>
  </div>
);
