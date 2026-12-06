import Link from "./index";

export default {
  title: "Atoms/Link",
  component: Link,
  args: { children: "Read the documentation", href: "#", variant: "default", external: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "subtle", "standalone"] },
  },
};

export const Playground = {};

const column = { display: "flex", flexDirection: "column" as const, gap: "var(--space-3)" };

export const Variants = () => (
  <div style={column}>
    <Link href="#">Default link</Link>
    <Link href="#" variant="subtle">
      Subtle link
    </Link>
    <Link href="#" variant="standalone">
      Standalone link
    </Link>
  </div>
);

export const External = () => (
  <Link href="https://react.dev" external>
    React documentation
  </Link>
);

export const InText = () => (
  <p>
    By continuing you accept our <Link href="#">terms of service</Link> and{" "}
    <Link href="#" variant="subtle">
      privacy policy
    </Link>
    .
  </p>
);
