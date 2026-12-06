import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Radio, { RadioGroup } from "./index";

afterEach(cleanup);

describe("Radio", () => {
  it("renders a native radio labelled by `label` and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Radio ref={ref} value="a" label="Option A" name="opt" />);
    const input = screen.getByRole("radio", { name: "Option A" }) as HTMLInputElement;
    expect(ref.current).toBe(input);
    expect(input.value).toBe("a");
    expect(input.name).toBe("opt");
  });

  it("is selected by clicking its label when standalone", () => {
    const onChange = vi.fn();
    render(<Radio value="a" label="Option A" onChange={onChange} />);
    fireEvent.click(screen.getByText("Option A"));
    expect((screen.getByRole("radio") as HTMLInputElement).checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("RadioGroup", () => {
  it("renders a labelled radiogroup and shares the name", () => {
    render(
      <RadioGroup label="Room" name="room" orientation="horizontal">
        <Radio value="single" label="Single" />
        <Radio value="double" label="Double" />
      </RadioGroup>
    );
    const group = screen.getByRole("radiogroup", { name: "Room" });
    expect(group.getAttribute("aria-orientation")).toBe("horizontal");
    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios.every((r) => r.name === "room")).toBe(true);
  });

  it("generates a shared name when omitted and accepts aria-label", () => {
    render(
      <RadioGroup aria-label="Room">
        <Radio value="single" label="Single" />
        <Radio value="double" label="Double" />
      </RadioGroup>
    );
    expect(screen.getByRole("radiogroup", { name: "Room" })).toBeTruthy();
    const [a, b] = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(a.name).toBeTruthy();
    expect(a.name).toBe(b.name);
  });

  it("works uncontrolled with defaultValue", () => {
    const onChange = vi.fn();
    render(
      <RadioGroup label="Room" defaultValue="single" onChange={onChange}>
        <Radio value="single" label="Single" />
        <Radio value="double" label="Double" />
      </RadioGroup>
    );
    const single = screen.getByRole("radio", { name: "Single" }) as HTMLInputElement;
    const double = screen.getByRole("radio", { name: "Double" }) as HTMLInputElement;
    expect(single.checked).toBe(true);
    fireEvent.click(double);
    expect(double.checked).toBe(true);
    expect(single.checked).toBe(false);
    expect(onChange).toHaveBeenCalledWith("double");
  });

  it("works controlled", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <RadioGroup label="Room" value="single" onChange={onChange}>
        <Radio value="single" label="Single" />
        <Radio value="double" label="Double" />
      </RadioGroup>
    );
    const double = screen.getByRole("radio", { name: "Double" }) as HTMLInputElement;
    fireEvent.click(double);
    expect(onChange).toHaveBeenCalledWith("double");
    expect(double.checked).toBe(false);
    rerender(
      <RadioGroup label="Room" value="double" onChange={onChange}>
        <Radio value="single" label="Single" />
        <Radio value="double" label="Double" />
      </RadioGroup>
    );
    expect(double.checked).toBe(true);
  });

  it("updates through state in a parent", () => {
    function Demo() {
      const [v, setV] = useState("a");
      return (
        <>
          <RadioGroup label="Letters" value={v} onChange={setV}>
            <Radio value="a" label="A" />
            <Radio value="b" label="B" />
          </RadioGroup>
          <output>{v}</output>
        </>
      );
    }
    render(<Demo />);
    fireEvent.click(screen.getByRole("radio", { name: "B" }));
    expect(screen.getByRole("status").textContent).toBe("b");
  });

  it("propagates disabled and invalid to its radios", () => {
    render(
      <RadioGroup label="Room" disabled invalid required>
        <Radio value="single" label="Single" />
      </RadioGroup>
    );
    const group = screen.getByRole("radiogroup");
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-required")).toBe("true");
    const radio = screen.getByRole("radio") as HTMLInputElement;
    expect(radio.disabled).toBe(true);
    expect(radio.getAttribute("aria-invalid")).toBe("true");
  });
});
