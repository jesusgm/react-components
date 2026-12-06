import ProgressBar from "./index";

export default {
  title: "Atoms/Progress Bar",
  component: ProgressBar,
  args: {
    value: 40,
    max: 100,
    label: "Uploading file",
    showLabel: true,
    showValue: true,
    indeterminate: false,
    variant: "primary",
    size: "md",
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "success", "warning", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
    value: { control: { type: "range", min: 0, max: 100 } },
  },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-4)", width: 320 };

export const Variants = () => (
  <div style={column}>
    <ProgressBar value={30} label="Primary" showLabel showValue />
    <ProgressBar value={100} variant="success" label="Success" showLabel showValue />
    <ProgressBar value={70} variant="warning" label="Warning" showLabel showValue />
    <ProgressBar value={90} variant="danger" label="Danger" showLabel showValue />
  </div>
);

export const Sizes = () => (
  <div style={column}>
    <ProgressBar value={50} size="sm" label="Small" />
    <ProgressBar value={50} size="md" label="Medium" />
  </div>
);

export const Indeterminate = () => (
  <div style={column}>
    <ProgressBar indeterminate label="Loading data" showLabel />
  </div>
);
