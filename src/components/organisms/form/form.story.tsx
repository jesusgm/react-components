import Button from "../../atoms/button";
import Checkbox from "../../atoms/checkbox";
import Switch from "../../atoms/switch";
import TextInput from "../../atoms/text-input";
import Textarea from "../../atoms/textarea";
import NumberStepper from "../../molecules/number-stepper";
import Rating from "../../molecules/rating";
import SegmentedControl from "../../molecules/segmented-control";
import Select from "../../molecules/select";
import Form, { Field, FormActions } from "./index";

export default {
  title: "Organisms/Form",
  component: Form,
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const Playground = () => (
  <Form
    style={{ maxWidth: 420 }}
    initialValues={{ name: "", email: "", country: "", guests: 2, room: "double", rating: 0, notes: "", newsletter: true, terms: false }}
    onSubmit={async (values) => {
      await wait(1000);
      alert(JSON.stringify(values, null, 2));
    }}
  >
    {(form) => (
      <>
        <Field name="name" label="Full name" required rules={{ minLength: 2 }}>
          <TextInput fullWidth autoComplete="name" />
        </Field>
        <Field
          name="email"
          label="Email"
          required
          helperText="We send the confirmation here"
          rules={{ pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" } }}
        >
          <TextInput type="email" fullWidth autoComplete="email" />
        </Field>
        <Field name="country" label="Country" required>
          <Select
            fullWidth
            placeholder="Choose a country"
            options={[
              { value: "es", label: "Spain" },
              { value: "fr", label: "France" },
              { value: "it", label: "Italy" },
            ]}
          />
        </Field>
        <Field name="guests" label="Guests" rules={{ validate: (v) => (v == null ? "Enter the number of guests" : undefined) }}>
          <NumberStepper min={1} max={8} />
        </Field>
        <Field name="room" label="Room">
          <SegmentedControl
            aria-label="Room"
            options={[
              { value: "single", label: "Single" },
              { value: "double", label: "Double" },
              { value: "suite", label: "Suite" },
            ]}
          />
        </Field>
        <Field name="rating" label="How was your last stay?">
          <Rating label="Last stay rating" />
        </Field>
        <Field name="notes" label="Notes" rules={{ maxLength: 200 }} helperText="Optional, up to 200 characters">
          <Textarea fullWidth />
        </Field>
        <Field name="newsletter">
          <Switch label="Send me offers" />
        </Field>
        <Field name="terms" rules={{ required: "You must accept the terms" }}>
          <Checkbox label="I accept the terms and conditions" />
        </Field>
        <FormActions>
          <Button type="reset" variant="ghost">
            Reset
          </Button>
          <Button type="submit" variant="primary" disabled={form.isSubmitting}>
            {form.isSubmitting ? "Booking…" : "Book"}
          </Button>
        </FormActions>
      </>
    )}
  </Form>
);

export const FormLevelValidation = () => (
  <Form
    style={{ maxWidth: 360 }}
    initialValues={{ password: "", confirm: "" }}
    validate={(values) => (values.confirm && values.password !== values.confirm ? { confirm: "Passwords do not match" } : {})}
    onSubmit={() => alert("Saved")}
  >
    <Field name="password" label="Password" required rules={{ minLength: 8 }}>
      <TextInput type="password" fullWidth />
    </Field>
    <Field name="confirm" label="Confirm password" required>
      <TextInput type="password" fullWidth />
    </Field>
    <FormActions>
      <Button type="submit" variant="primary">
        Save
      </Button>
    </FormActions>
  </Form>
);

export const AsyncValidation = () => (
  <Form
    style={{ maxWidth: 360 }}
    initialValues={{ username: "" }}
    validateOn="submit"
    validate={async (values) => {
      await wait(600);
      return values.username === "admin" ? { username: "That username is taken" } : {};
    }}
    onSubmit={() => alert("Available!")}
  >
    {(form) => (
      <>
        <Field name="username" label="Username" required helperText='Try "admin"'>
          <TextInput fullWidth />
        </Field>
        <FormActions align="start">
          <Button type="submit" variant="primary" disabled={form.isSubmitting}>
            {form.isSubmitting ? "Checking…" : "Check"}
          </Button>
        </FormActions>
      </>
    )}
  </Form>
);

export const RenderPropField = () => (
  <Form style={{ maxWidth: 360 }} initialValues={{ code: "" }} validateOn="change">
    <Field name="code" label="Promo code" rules={{ pattern: { value: /^[A-Z0-9]*$/, message: "Use capital letters and digits" } }}>
      {({ field, meta }) => (
        <TextInput {...field} value={String(field.value)} invalid={meta.invalid} fullWidth placeholder="SUMMER24" />
      )}
    </Field>
  </Form>
);
