import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import TextInput from "../../atoms/text-input";
import FormField from "./index";

afterEach(cleanup);

describe("FormField", () => {
  it("links the label to the control with a generated id", () => {
    render(
      <FormField label="Email">
        <input />
      </FormField>
    );
    const input = screen.getByLabelText("Email");
    expect(input.tagName).toBe("INPUT");
    expect(input.id).toBeTruthy();
  });

  it("uses htmlFor or the child's own id", () => {
    const { rerender } = render(
      <FormField label="Name" htmlFor="custom">
        <input />
      </FormField>
    );
    expect(screen.getByLabelText("Name").id).toBe("custom");
    rerender(
      <FormField label="Name">
        <input id="own" />
      </FormField>
    );
    expect(screen.getByLabelText("Name").id).toBe("own");
  });

  it("describes the control with the helper text", () => {
    render(
      <FormField label="Name" helperText="Your full name">
        <input />
      </FormField>
    );
    const input = screen.getByLabelText("Name");
    const helper = screen.getByText("Your full name");
    expect(input.getAttribute("aria-describedby")).toBe(helper.id);
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("wires the error: aria-invalid, describedby and a polite live region", () => {
    render(
      <FormField label="Name" helperText="Hint" error="Required">
        <TextInput />
      </FormField>
    );
    const input = screen.getByLabelText("Name");
    const error = screen.getByText("Required");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(input.getAttribute("aria-describedby")?.split(" ").length).toBe(2);
    expect(error.getAttribute("aria-live")).toBe("polite");
    // TextInput received `invalid` and applied its invalid style
    expect(input.parentElement?.className).toContain("ds-text-input--invalid");
  });

  it("keeps an empty live region when there is no error", () => {
    const { container } = render(
      <FormField label="Name">
        <input />
      </FormField>
    );
    const region = container.querySelector("[aria-live='polite']");
    expect(region).toBeTruthy();
    expect(region?.textContent).toBe("");
  });

  it("passes required and disabled without overriding props the child sets", () => {
    render(
      <FormField label="Name" required disabled>
        <input disabled={false} aria-describedby="extra" />
      </FormField>
    );
    const input = screen.getByLabelText(/Name/) as HTMLInputElement;
    expect(input.required).toBe(true);
    expect(input.disabled).toBe(false);
    expect(input.getAttribute("aria-describedby")).toBe("extra");
  });

  it("supports a render-prop child", () => {
    render(
      <FormField label="Custom" error="Bad" required>
        {(props) => (
          <input
            id={props.id}
            aria-describedby={props["aria-describedby"]}
            aria-invalid={props["aria-invalid"]}
            data-required={String(props.required)}
          />
        )}
      </FormField>
    );
    const input = screen.getByLabelText(/Custom/);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("data-required")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Bad").id);
  });
});
