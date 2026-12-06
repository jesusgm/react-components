import Button from "../button";
import VisuallyHidden from "./index";

export default {
  title: "Atoms/Visually Hidden",
  component: VisuallyHidden,
  args: { children: "Only screen readers can read this" },
};

export const Playground = () => (
  <p>
    The text after this sentence is visually hidden but announced by screen readers.
    <VisuallyHidden>Only screen readers can read this</VisuallyHidden>
  </p>
);

export const InIconButton = () => (
  <Button iconOnly>
    <span aria-hidden="true">×</span>
    <VisuallyHidden>Close</VisuallyHidden>
  </Button>
);
