import Button from "../../atoms/button";
import SegmentedControl, { ButtonGroup } from "./index";

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year", disabled: true },
];

export default {
  title: "Molecules/Segmented Control",
  component: SegmentedControl,
  args: { options, defaultValue: "week", size: "md", fullWidth: false, disabled: false, "aria-label": "Time range" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};

export const Playground = {};

const stack = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)", alignItems: "flex-start" };

export const Sizes = () => (
  <div style={stack}>
    <SegmentedControl aria-label="Small" size="sm" options={options} defaultValue="day" />
    <SegmentedControl aria-label="Medium" size="md" options={options} defaultValue="day" />
    <SegmentedControl aria-label="Large" size="lg" options={options} defaultValue="day" />
  </div>
);

const GridIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <rect x="2" y="2" width="5" height="5" rx="1" />
    <rect x="9" y="2" width="5" height="5" rx="1" />
    <rect x="2" y="9" width="5" height="5" rx="1" />
    <rect x="9" y="9" width="5" height="5" rx="1" />
  </svg>
);
const ListIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <rect x="2" y="3" width="12" height="2" rx="1" />
    <rect x="2" y="7" width="12" height="2" rx="1" />
    <rect x="2" y="11" width="12" height="2" rx="1" />
  </svg>
);

export const WithIcons = () => (
  <SegmentedControl
    aria-label="View"
    defaultValue="grid"
    options={[
      { value: "grid", label: "Grid", icon: <GridIcon /> },
      { value: "list", label: "List", icon: <ListIcon /> },
    ]}
  />
);

export const FullWidth = () => <SegmentedControl aria-label="Time range" options={options} defaultValue="month" fullWidth />;

export const ButtonGroups = () => (
  <div style={stack}>
    <ButtonGroup aria-label="Text alignment">
      <Button>Left</Button>
      <Button>Center</Button>
      <Button>Right</Button>
    </ButtonGroup>
    <ButtonGroup aria-label="Actions" attached={false}>
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
    </ButtonGroup>
    <ButtonGroup aria-label="Vertical" orientation="vertical">
      <Button>Top</Button>
      <Button>Middle</Button>
      <Button>Bottom</Button>
    </ButtonGroup>
  </div>
);
