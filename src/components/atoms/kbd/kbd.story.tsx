import Kbd from "./index";

export default {
  title: "Atoms/Kbd",
  component: Kbd,
  args: { children: "Esc" },
};

export const Playground = {};

export const Combination = () => <Kbd keys={["Ctrl", "Shift", "K"]} />;

export const InText = () => (
  <p>
    Press <Kbd keys={["⌘", "K"]} /> to open the command palette, or <Kbd>Esc</Kbd> to close it.
  </p>
);
