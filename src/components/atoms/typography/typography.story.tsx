import Text, { Heading } from "./index";

export default {
  title: "Atoms/Typography",
  component: Text,
  args: { children: "The quick brown fox jumps over the lazy dog", as: "p", size: "md", tone: "default", weight: "regular", truncate: false },
  argTypes: {
    as: { control: "select", options: ["p", "span", "div", "small", "strong", "em", "label"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg"] },
    tone: {
      control: "select",
      options: ["default", "muted", "subtle", "primary", "success", "warning", "danger"],
    },
    weight: { control: "inline-radio", options: ["regular", "medium", "semibold", "bold"] },
  },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)" };

export const Headings = () => (
  <div style={column}>
    <Heading level={1}>Heading level 1</Heading>
    <Heading level={2}>Heading level 2</Heading>
    <Heading level={3}>Heading level 3</Heading>
    <Heading level={4}>Heading level 4</Heading>
    <Heading level={5}>Heading level 5</Heading>
    <Heading level={6}>Heading level 6</Heading>
    <Heading level={2} size="md">
      Level 2 with a small visual size
    </Heading>
  </div>
);

export const Sizes = () => (
  <div style={column}>
    <Text size="xs">Extra small text</Text>
    <Text size="sm">Small text</Text>
    <Text size="md">Medium text</Text>
    <Text size="lg">Large text</Text>
  </div>
);

export const Tones = () => (
  <div style={column}>
    {(["default", "muted", "subtle", "primary", "success", "warning", "danger"] as const).map((tone) => (
      <Text key={tone} tone={tone}>
        Tone {tone}
      </Text>
    ))}
  </div>
);

export const Weights = () => (
  <div style={column}>
    {(["regular", "medium", "semibold", "bold"] as const).map((weight) => (
      <Text key={weight} weight={weight}>
        Weight {weight}
      </Text>
    ))}
  </div>
);

export const Truncate = () => (
  <div style={{ width: 240 }}>
    <Text truncate>
      This is a very long sentence that will not fit in the available width and gets cut with an ellipsis.
    </Text>
  </div>
);
