import Button from "../../atoms/button";
import Card, { CardBody, CardFooter, CardHeader, CardMedia } from "./index";

export default {
  title: "Molecules/Card",
  component: Card,
  args: { variant: "outlined", padding: "md", interactive: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["outlined", "elevated", "filled"] },
    padding: { control: "inline-radio", options: ["none", "sm", "md", "lg"] },
    as: { control: "inline-radio", options: ["div", "article", "section"] },
  },
};

const image =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160"><rect width="400" height="160" fill="lightsteelblue"/></svg>'
  );

export const Playground = {
  render: (args: Record<string, unknown>) => (
    <div style={{ maxWidth: 320 }}>
      <Card {...args}>
        <CardHeader title="Hotel Barcelona" subtitle="3 nights · 2 guests" />
        <CardBody>Central location, free cancellation until 48 hours before check-in.</CardBody>
        <CardFooter>
          <Button size="sm" variant="ghost">Details</Button>
          <Button size="sm" variant="primary">Book</Button>
        </CardFooter>
      </Card>
    </div>
  ),
};

const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--space-4)" };

export const Variants = () => (
  <div style={grid}>
    {(["outlined", "elevated", "filled"] as const).map((variant) => (
      <Card key={variant} variant={variant}>
        <CardHeader title={variant} subtitle="Card variant" />
        <CardBody>Some content.</CardBody>
      </Card>
    ))}
  </div>
);

export const WithMedia = () => (
  <div style={{ maxWidth: 320 }}>
    <Card as="article">
      <CardMedia src={image} alt="" height={160} />
      <CardHeader title="Seaside apartment" subtitle="From 89 € / night" actions={<Button size="sm" variant="ghost" iconOnly aria-label="Save">♡</Button>} />
      <CardBody>Two bedrooms, terrace and sea views.</CardBody>
    </Card>
  </div>
);

export const Interactive = () => (
  <div style={grid}>
    <Card interactive as="article">
      <CardBody>
        <a href="#card" style={{ color: "inherit" }}>Clickable card with a link</a>
      </CardBody>
    </Card>
    <Card interactive variant="elevated" tabIndex={0} role="button" onClick={() => {}}>
      <CardBody>Clickable card as a button</CardBody>
    </Card>
  </div>
);

export const Paddings = () => (
  <div style={grid}>
    {(["none", "sm", "md", "lg"] as const).map((padding) => (
      <Card key={padding} padding={padding}>
        <CardBody>padding="{padding}"</CardBody>
      </Card>
    ))}
  </div>
);
