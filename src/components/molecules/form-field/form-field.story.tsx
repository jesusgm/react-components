import Checkbox from "../../atoms/checkbox";
import TextInput from "../../atoms/text-input";
import Textarea from "../../atoms/textarea";
import FormField from "./index";

export default {
  title: "Molecules/Form Field",
  component: FormField,
  args: { label: "Email", helperText: "We never share your email.", required: false, disabled: false, error: "" },
};

export const Playground = (args: Record<string, unknown>) => (
  <FormField {...args}>
    <TextInput type="email" placeholder="you@example.com" />
  </FormField>
);

const stack = { display: "flex", flexDirection: "column" as const, gap: "var(--space-4)", maxWidth: 360 };

export const States = () => (
  <div style={stack}>
    <FormField label="Default" helperText="Helper text">
      <TextInput fullWidth />
    </FormField>
    <FormField label="Required" required>
      <TextInput fullWidth />
    </FormField>
    <FormField label="With error" error="This field is required">
      <TextInput fullWidth />
    </FormField>
    <FormField label="Disabled" disabled helperText="Not editable">
      <TextInput fullWidth />
    </FormField>
  </div>
);

export const OtherControls = () => (
  <div style={stack}>
    <FormField label="Comments" helperText="Max 200 characters">
      <Textarea fullWidth />
    </FormField>
    <FormField error="You must accept to continue">
      <Checkbox label="I accept the terms" />
    </FormField>
  </div>
);

export const RenderProp = () => (
  <FormField label="Custom control" helperText="Wired through a render prop">
    {(props) => <TextInput {...props} placeholder="Custom input" />}
  </FormField>
);
