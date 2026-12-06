import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Select from "./index";

afterEach(cleanup);

const options = [
  { value: "es", label: "Spain" },
  { value: "fr", label: "France" },
  { value: "it", label: "Italy", disabled: true },
];

describe("Select", () => {
  it("renders options from the options prop and forwards the ref", () => {
    const ref = createRef<HTMLSelectElement>();
    render(<Select aria-label="Country" options={options} ref={ref} />);
    const select = screen.getByLabelText("Country") as HTMLSelectElement;
    expect(ref.current).toBe(select);
    expect(select.options.length).toBe(3);
    expect(select.options[2].disabled).toBe(true);
  });

  it("renders option children", () => {
    render(
      <Select aria-label="Size">
        <option value="s">Small</option>
        <option value="m">Medium</option>
      </Select>
    );
    expect((screen.getByLabelText("Size") as HTMLSelectElement).options.length).toBe(2);
  });

  it("shows a disabled hidden placeholder while nothing is selected", () => {
    render(<Select aria-label="Country" options={options} placeholder="Choose…" />);
    const select = screen.getByLabelText("Country") as HTMLSelectElement;
    expect(select.value).toBe("");
    const placeholder = select.options[0];
    expect(placeholder.textContent).toBe("Choose…");
    expect(placeholder.disabled).toBe(true);
    expect(placeholder.hidden).toBe(true);
  });

  it("works uncontrolled and calls onChange", () => {
    const onChange = vi.fn();
    render(<Select aria-label="Country" options={options} defaultValue="fr" onChange={onChange} />);
    const select = screen.getByLabelText("Country") as HTMLSelectElement;
    expect(select.value).toBe("fr");
    fireEvent.change(select, { target: { value: "es" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(select.value).toBe("es");
  });

  it("works controlled", () => {
    render(<Select aria-label="Country" options={options} value="es" onChange={() => {}} />);
    expect((screen.getByLabelText("Country") as HTMLSelectElement).value).toBe("es");
  });

  it("sets aria-invalid, disabled and puts className on the wrapper", () => {
    render(<Select aria-label="Country" options={options} invalid disabled className="extra" />);
    const select = screen.getByLabelText("Country") as HTMLSelectElement;
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(select.disabled).toBe(true);
    expect(select.className).not.toContain("extra");
    expect(select.parentElement?.className).toContain("extra");
  });
});
