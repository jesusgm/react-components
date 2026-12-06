import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Button from "../../atoms/button";
import Checkbox from "../../atoms/checkbox";
import Switch from "../../atoms/switch";
import TextInput from "../../atoms/text-input";
import NumberStepper from "../../molecules/number-stepper";
import Select from "../../molecules/select";
import Form, { Field, FormActions, useForm } from "./index";
import type { FormValues } from "./index";

afterEach(cleanup);

const formEl = () => document.querySelector("form") as HTMLFormElement;
const submit = () => act(async () => void fireEvent.submit(formEl()));

describe("Form", () => {
  it("renders a noValidate form with fields wired to values", () => {
    render(
      <Form initialValues={{ name: "Ana" }}>
        <Field name="name" label="Name">
          <TextInput />
        </Field>
      </Form>
    );
    expect(formEl().noValidate).toBe(true);
    const input = screen.getByLabelText("Name") as HTMLInputElement;
    expect(input.value).toBe("Ana");
    expect(input.name).toBe("name");
    fireEvent.change(input, { target: { value: "Bea" } });
    expect(input.value).toBe("Bea");
  });

  it("submits the values when valid", async () => {
    const onSubmit = vi.fn();
    render(
      <Form initialValues={{ name: "" }} onSubmit={onSubmit}>
        <Field name="name" label="Name" required>
          <TextInput />
        </Field>
        <FormActions>
          <Button type="submit">Save</Button>
        </FormActions>
      </Form>
    );
    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: "Ana" } });
    await submit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: "Ana" });
    expect(typeof onSubmit.mock.calls[0][1].reset).toBe("function");
  });

  it("blocks submit, shows errors and focuses the first invalid field", async () => {
    const onSubmit = vi.fn();
    render(
      <Form initialValues={{ first: "ok", second: "", third: "" }} onSubmit={onSubmit}>
        <Field name="first" label="First" required>
          <TextInput />
        </Field>
        <Field name="second" label="Second" rules={{ required: "Second is needed" }}>
          <TextInput />
        </Field>
        <Field name="third" label="Third" required>
          <TextInput />
        </Field>
      </Form>
    );
    await submit();
    expect(onSubmit).not.toHaveBeenCalled();
    const second = screen.getByLabelText(/Second/);
    expect(screen.getByText("Second is needed")).toBeTruthy();
    expect(screen.getByText("This field is required")).toBeTruthy();
    expect(second.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(second);
  });

  it("validates on blur by default and re-validates on change once an error is shown", () => {
    render(
      <Form initialValues={{ name: "" }}>
        <Field name="name" label="Name" rules={{ minLength: 3 }}>
          <TextInput />
        </Field>
      </Form>
    );
    const input = screen.getByLabelText("Name");
    fireEvent.change(input, { target: { value: "ab" } });
    expect(screen.queryByText("Must be at least 3 characters")).toBeNull();
    fireEvent.blur(input);
    expect(screen.getByText("Must be at least 3 characters")).toBeTruthy();
    fireEvent.change(input, { target: { value: "abc" } });
    expect(screen.queryByText("Must be at least 3 characters")).toBeNull();
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("validates on change when validateOn='change'", () => {
    render(
      <Form initialValues={{ code: "" }} validateOn="change">
        <Field name="code" label="Code" rules={{ pattern: { value: /^\d+$/, message: "Digits only" } }}>
          <TextInput />
        </Field>
      </Form>
    );
    fireEvent.change(screen.getByLabelText("Code"), { target: { value: "12a" } });
    expect(screen.getByText("Digits only")).toBeTruthy();
  });

  it("only validates on submit when validateOn='submit'", async () => {
    render(
      <Form initialValues={{ name: "" }} validateOn="submit">
        <Field name="name" label="Name" required>
          <TextInput />
        </Field>
      </Form>
    );
    const input = screen.getByLabelText(/Name/);
    fireEvent.blur(input);
    expect(screen.queryByText("This field is required")).toBeNull();
    await submit();
    expect(screen.getByText("This field is required")).toBeTruthy();
    fireEvent.change(input, { target: { value: "x" } });
    expect(screen.queryByText("This field is required")).toBeNull();
  });

  it("supports maxLength, custom validate and form-level validate", async () => {
    const onSubmit = vi.fn();
    render(
      <Form
        initialValues={{ user: "toolongname", password: "a", confirm: "b" }}
        validate={(values) => (values.password !== values.confirm ? { confirm: "Passwords differ" } : {})}
        onSubmit={onSubmit}
      >
        <Field name="user" label="User" rules={{ maxLength: { value: 5, message: "Too long" } }}>
          <TextInput />
        </Field>
        <Field
          name="password"
          label="Password"
          rules={{ validate: (value) => (String(value).length < 2 ? "Too short" : undefined) }}
        >
          <TextInput />
        </Field>
        <Field name="confirm" label="Confirm">
          <TextInput />
        </Field>
      </Form>
    );
    await submit();
    expect(screen.getByText("Too long")).toBeTruthy();
    expect(screen.getByText("Too short")).toBeTruthy();
    expect(screen.getByText("Passwords differ")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("supports async form-level validation", async () => {
    let resolve!: (errors: Record<string, string>) => void;
    const onSubmit = vi.fn();
    render(
      <Form
        initialValues={{ email: "taken@example.com" }}
        validate={() => new Promise((r) => (resolve = r))}
        onSubmit={onSubmit}
      >
        <Field name="email" label="Email">
          <TextInput />
        </Field>
      </Form>
    );
    await submit();
    expect(formEl().getAttribute("aria-busy")).toBe("true");
    await act(async () => resolve({ email: "Email already in use" }));
    expect(screen.getByText("Email already in use")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(formEl().getAttribute("aria-busy")).toBeNull();
  });

  it("tracks isSubmitting during an async onSubmit and ignores double submits", async () => {
    let finish!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => (finish = r)));
    render(
      <Form initialValues={{ name: "Ana" }} onSubmit={onSubmit}>
        {(form) => (
          <Button type="submit" disabled={form.isSubmitting}>
            {form.isSubmitting ? "Saving" : "Save"}
          </Button>
        )}
      </Form>
    );
    await submit();
    expect(screen.getByRole("button").textContent).toBe("Saving");
    await submit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    expect(screen.getByRole("button").textContent).toBe("Save");
  });

  it("lets onSubmit set server errors through the helpers", async () => {
    render(
      <Form
        initialValues={{ name: "Ana" }}
        onSubmit={async (_values, helpers) => {
          helpers.setFieldError("name", "Name already taken");
        }}
      >
        <Field name="name" label="Name">
          <TextInput />
        </Field>
      </Form>
    );
    await submit();
    expect(screen.getByText("Name already taken")).toBeTruthy();
  });

  it("resets values, errors and touched (API and native reset button)", async () => {
    let api!: ReturnType<typeof useForm>;
    const Spy = () => {
      api = useForm();
      return null;
    };
    render(
      <Form initialValues={{ name: "" }}>
        <Spy />
        <Field name="name" label="Name" required>
          <TextInput />
        </Field>
        <button type="reset">Reset</button>
      </Form>
    );
    const input = screen.getByLabelText(/Name/) as HTMLInputElement;
    await submit();
    expect(screen.getByText("This field is required")).toBeTruthy();
    fireEvent.change(input, { target: { value: "typed" } });
    expect(api.submitCount).toBe(1);
    fireEvent.click(screen.getByText("Reset"));
    expect(input.value).toBe("");
    expect(screen.queryByText("This field is required")).toBeNull();
    expect(api.submitCount).toBe(0);
    expect(api.touched).toEqual({});
    act(() => api.reset({ name: "Fresh" }));
    expect(input.value).toBe("Fresh");
  });

  it("wires Checkbox and Switch with checked and boolean values", async () => {
    const onSubmit = vi.fn();
    render(
      <Form initialValues={{ terms: false, news: true }} onSubmit={onSubmit}>
        <Field name="terms" rules={{ required: "Accept the terms" }}>
          <Checkbox label="I accept the terms" />
        </Field>
        <Field name="news">
          <Switch label="Newsletter" />
        </Field>
      </Form>
    );
    const terms = screen.getByLabelText("I accept the terms") as HTMLInputElement;
    const news = screen.getByLabelText("Newsletter") as HTMLInputElement;
    expect(terms.checked).toBe(false);
    expect(news.checked).toBe(true);
    await submit();
    expect(screen.getByText("Accept the terms")).toBeTruthy();
    expect(document.activeElement).toBe(terms);
    fireEvent.click(terms);
    fireEvent.click(news);
    expect(terms.checked).toBe(true);
    expect(news.checked).toBe(false);
    await submit();
    expect(onSubmit).toHaveBeenCalledWith({ terms: true, news: false }, expect.anything());
  });

  it("wires controls that emit raw values (NumberStepper) and native selects", async () => {
    const onSubmit = vi.fn();
    render(
      <Form initialValues={{ guests: 2, country: "" }} onSubmit={onSubmit}>
        <Field name="guests" label="Guests">
          <NumberStepper min={1} />
        </Field>
        <Field name="country" label="Country" required>
          <Select placeholder="Choose" options={[{ value: "es", label: "Spain" }]} />
        </Field>
      </Form>
    );
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    fireEvent.change(screen.getByLabelText(/Country/), { target: { value: "es" } });
    await submit();
    expect(onSubmit).toHaveBeenCalledWith({ guests: 3, country: "es" }, expect.anything());
  });

  it("supports a render-prop Field child", async () => {
    render(
      <Form initialValues={{ note: "" }}>
        <Field name="note" label="Note" helperText="Optional" rules={{ required: true }}>
          {({ field, meta }) => (
            <>
              <input {...field} value={String(field.value)} />
              <span data-testid="meta">{meta.invalid ? "invalid" : "valid"}</span>
            </>
          )}
        </Field>
      </Form>
    );
    const input = screen.getByLabelText(/Note/) as HTMLInputElement;
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Optional").id);
    await submit();
    expect(screen.getByTestId("meta").textContent).toBe("invalid");
    fireEvent.change(input, { target: { value: "hello" } });
    expect(input.value).toBe("hello");
    expect(screen.getByTestId("meta").textContent).toBe("valid");
  });

  it("exposes the API to a render-function child and through useForm", () => {
    const seen: FormValues[] = [];
    const Values = () => {
      const { values } = useForm();
      seen.push(values);
      return null;
    };
    render(
      <Form initialValues={{ a: 1 }}>
        {(form) => (
          <>
            <Values />
            <button type="button" onClick={() => form.setValue("a", 2)}>
              set
            </button>
          </>
        )}
      </Form>
    );
    fireEvent.click(screen.getByText("set"));
    expect(seen[seen.length - 1]).toEqual({ a: 2 });
  });

  it("throws a helpful error when Field is used outside a Form", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <Field name="x">
          <input />
        </Field>
      )
    ).toThrow("Field must be used inside <Form>");
    spy.mockRestore();
  });
});
