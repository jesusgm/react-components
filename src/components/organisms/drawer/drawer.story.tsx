import { useState } from "react";
import Button from "../../atoms/button";
import Drawer, { type DrawerProps } from "./index";

export default {
  title: "Organisms/Drawer",
  component: Drawer,
  args: { title: "Filters", description: "Refine the results.", side: "right", size: "md" },
  argTypes: {
    side: { control: "inline-radio", options: ["left", "right", "top", "bottom"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

type StoryArgs = Omit<DrawerProps, "open" | "onClose">;

export const Playground = (args: StoryArgs) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        Open drawer
      </Button>
      <Drawer
        {...args}
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Reset</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              Apply
            </Button>
          </>
        }
      >
        <p>Drawer content goes here.</p>
      </Drawer>
    </>
  );
};

export const Sides = () => {
  const [side, setSide] = useState<DrawerProps["side"] | null>(null);
  return (
    <div style={{ display: "flex", gap: "var(--space-2)" }}>
      {(["left", "right", "top", "bottom"] as const).map((s) => (
        <Button key={s} onClick={() => setSide(s)}>
          {s}
        </Button>
      ))}
      <Drawer open={side !== null} onClose={() => setSide(null)} side={side ?? "right"} title={`Side: ${side}`}>
        <p>Slides in from the {side}.</p>
      </Drawer>
    </div>
  );
};

/** Rendered already open, to review the open state. */
export const Open = (args: StoryArgs) => (
  <Drawer {...args} open onClose={() => {}}>
    <p>Price, stars and guest rating filters go here.</p>
  </Drawer>
);
