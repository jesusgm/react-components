import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TextInput from "./index";

afterEach(cleanup);

describe("TextInput", () => {
  it("renders a text input and forwards props and ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<TextInput ref={ref} aria-label="Name" placeholder="Your name" className="extra" inputClassName="field-extra" />);
    const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
    expect(ref.current).toBe(input);
    expect(input.type).toBe("text");
    expect(input.placeholder).toBe("Your name");
    expect(input.className).toContain("field-extra");
    expect(input.parentElement!.className).toContain("extra");
    expect(input.parentElement!.className).toContain("ds-text-input");
    expect(input.hasAttribute("size")).toBe(false);
  });

  it("works uncontrolled and calls onChange", () => {
    const onChange = vi.fn();
    render(<TextInput aria-label="Name" defaultValue="a" onChange={onChange} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "abc" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input.value).toBe("abc");
  });

  it("sets aria-invalid when invalid", () => {
    const { rerender } = render(<TextInput aria-label="Name" />);
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBeNull();
    rerender(<TextInput aria-label="Name" invalid />);
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  });

  it("renders decorative icons hidden from assistive technology", () => {
    const { container } = render(
      <TextInput aria-label="Search" startIcon={<span>S</span>} endIcon={<span>E</span>} />
    );
    const icons = container.querySelectorAll(".ds-text-input__icon");
    expect(icons.length).toBe(2);
    icons.forEach((icon) => expect(icon.getAttribute("aria-hidden")).toBe("true"));
  });

  it("supports disabled", () => {
    render(<TextInput aria-label="Name" disabled />);
    expect((screen.getByRole("textbox") as HTMLInputElement).disabled).toBe(true);
  });
});
