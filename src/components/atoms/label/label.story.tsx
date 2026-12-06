import TextInput from "../text-input";
import Label from "./index";

export default {
  title: "Atoms/Label",
  component: Label,
  args: { children: "Email address", required: false, disabled: false },
};

export const Playground = {};

export const Required = () => <Label required>Email address</Label>;

export const Disabled = () => <Label disabled>Email address</Label>;

export const WithInput = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
    <Label htmlFor="label-story-input" required>
      Full name
    </Label>
    <TextInput id="label-story-input" />
  </div>
);
