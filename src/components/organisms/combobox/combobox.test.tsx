import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Combobox, { type ComboboxOption } from "./index";

afterEach(cleanup);

const options: ComboboxOption[] = [
  { value: "bcn", label: "Barcelona", description: "Spain" },
  { value: "mad", label: "Madrid" },
  { value: "par", label: "Paris", disabled: true },
  { value: "rom", label: "Rome" },
  { value: "ber", label: "Berlin" },
];

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const active = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "");
const optionLabels = () => screen.queryAllByRole("option").map((o) => o.textContent);

describe("Combobox", () => {
  it("has combobox ARIA attributes and opens the listbox with ArrowDown", () => {
    render(<Combobox aria-label="City" options={options} />);
    expect(input().getAttribute("aria-autocomplete")).toBe("list");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    const listbox = screen.getByRole("listbox");
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(input().getAttribute("aria-controls")).toBe(listbox.id);
    expect(listbox.getAttribute("aria-label")).toBe("City");
    expect(active()?.textContent).toContain("Barcelona");
    expect(screen.getByText("Paris").closest("[role=option]")?.getAttribute("aria-disabled")).toBe("true");
  });

  it("moves the active option with arrows (skipping disabled), Home and End", () => {
    render(<Combobox aria-label="City" options={options} />);
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(active()?.textContent).toBe("Madrid");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(active()?.textContent).toBe("Rome");
    fireEvent.keyDown(input(), { key: "End" });
    expect(active()?.textContent).toBe("Berlin");
    fireEvent.keyDown(input(), { key: "Home" });
    expect(active()?.textContent).toContain("Barcelona");
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(active()?.textContent).toBe("Berlin");
  });

  it("ArrowUp opens with the last option active", () => {
    render(<Combobox aria-label="City" options={options} />);
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(active()?.textContent).toBe("Berlin");
  });

  it("filters case-insensitively, highlights the match and selects with Enter", () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="City" options={options} onChange={onChange} />);
    fireEvent.change(input(), { target: { value: "R" } });
    expect(optionLabels()).toEqual(["BarcelonaSpain", "Madrid", "Paris", "Rome", "Berlin"]);
    fireEvent.change(input(), { target: { value: "ro" } });
    expect(optionLabels()).toEqual(["Rome"]);
    expect(document.querySelector("mark.ds-combobox__match")?.textContent).toBe("Ro");
    expect(active()?.textContent).toBe("Rome");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("rom");
    expect(input().value).toBe("Rome");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("shows the empty text when nothing matches", () => {
    render(<Combobox aria-label="City" options={options} emptyText="Nothing found" />);
    fireEvent.change(input(), { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toBe("Nothing found");
    expect(screen.queryAllByRole("option").length).toBe(0);
  });

  it("shows a loading state and skips filtering with filter={false}", () => {
    render(<Combobox aria-label="City" options={options} filter={false} loading />);
    fireEvent.change(input(), { target: { value: "zzz" } });
    expect(screen.getAllByRole("option").length).toBe(5);
    expect(screen.getAllByText("Loading…").length).toBe(2); // visible text + spinner label
    expect(screen.getByRole("status").textContent).toContain("Loading…");
  });

  it("selects on click, ignores disabled options and shows all options after selection", () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="City" options={options} onChange={onChange} />);
    fireEvent.click(input());
    fireEvent.click(screen.getByText("Paris"));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Madrid"));
    expect(onChange).toHaveBeenCalledWith("mad");
    expect(input().value).toBe("Madrid");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(screen.getAllByRole("option").length).toBe(5);
    expect(active()?.textContent).toBe("Madrid");
    expect(active()?.getAttribute("aria-selected")).toBe("true");
  });

  it("Escape closes the list, then clears the input", () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="City" options={options} defaultValue="mad" onChange={onChange} />);
    expect(input().value).toBe("Madrid");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input().value).toBe("Madrid");
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(input().value).toBe("");
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("lets Escape through (not prevented) when there is nothing to close or clear", () => {
    render(<Combobox aria-label="City" options={options} />);
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(fireEvent.keyDown(input(), { key: "Escape" })).toBe(false); // prevented: closed the list
    expect(fireEvent.keyDown(input(), { key: "Escape" })).toBe(true); // not prevented: a parent dialog may close
  });

  it("Tab closes without selecting; blur restores the selected label", () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="City" options={options} defaultValue="mad" onChange={onChange} />);
    fireEvent.change(input(), { target: { value: "ber" } });
    fireEvent.keyDown(input(), { key: "Tab" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    expect(input().value).toBe("Madrid");
  });

  it("supports controlled value and inputValue", () => {
    function Demo() {
      const [value, setValue] = useState<string | null>("bcn");
      const [text, setText] = useState("");
      return (
        <>
          <Combobox
            aria-label="City"
            options={options}
            value={value}
            onChange={setValue}
            inputValue={text}
            onInputChange={setText}
          />
          <output data-testid="out">{`${value}|${text}`}</output>
        </>
      );
    }
    render(<Demo />);
    expect(screen.getByTestId("out").textContent).toBe("bcn|Barcelona");
    fireEvent.change(input(), { target: { value: "be" } });
    expect(screen.getByTestId("out").textContent).toBe("bcn|be");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(screen.getByTestId("out").textContent).toBe("ber|Berlin");
  });

  it("supports controlled open state", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Combobox aria-label="City" options={options} open={false} onOpenChange={onOpenChange} />
    );
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("listbox")).toBeNull();
    rerender(<Combobox aria-label="City" options={options} open onOpenChange={onOpenChange} />);
    expect(screen.getByRole("listbox")).toBeTruthy();
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("offers a create option when creatable", () => {
    const onCreate = vi.fn();
    render(<Combobox aria-label="City" options={options} creatable onCreate={onCreate} />);
    fireEvent.change(input(), { target: { value: "Lisbon" } });
    expect(optionLabels()).toEqual(["Create “Lisbon”"]);
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onCreate).toHaveBeenCalledWith("Lisbon");
    fireEvent.change(input(), { target: { value: "rome" } });
    expect(optionLabels()).toEqual(["Rome"]);
  });

  it("multiple mode: chips, toggling, Backspace removes the last one", () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="Cities" multiple options={options} defaultValue={["bcn"]} onChange={onChange} />);
    expect(screen.getByText("Barcelona").closest(".ds-combobox__chip")).toBeTruthy();
    fireEvent.change(input(), { target: { value: "mad" } });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["bcn", "mad"]);
    expect(input().value).toBe("");
    const listbox = screen.getByRole("listbox");
    expect(listbox.getAttribute("aria-multiselectable")).toBe("true");
    expect(screen.getByRole("option", { name: "Madrid" }).getAttribute("aria-selected")).toBe("true");
    fireEvent.click(screen.getByRole("option", { name: /Barcelona/ }));
    expect(onChange).toHaveBeenLastCalledWith(["mad"]);
    fireEvent.keyDown(input(), { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("multiple mode: chip remove button", () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="Cities" multiple options={options} defaultValue={["bcn", "rom"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove Rome" }));
    expect(onChange).toHaveBeenCalledWith(["bcn"]);
  });

  it("disabled and invalid states", () => {
    const { rerender } = render(<Combobox aria-label="City" options={options} disabled />);
    expect(input().disabled).toBe(true);
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(screen.queryByRole("listbox")).toBeNull();
    rerender(<Combobox aria-label="City" options={options} invalid />);
    expect(input().getAttribute("aria-invalid")).toBe("true");
  });

  it("forwards the ref and rest props to the input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Combobox ref={ref} aria-label="City" options={options} name="city" placeholder="Pick a city" />);
    expect(ref.current).toBe(input());
    expect(input().name).toBe("city");
    expect(input().placeholder).toBe("Pick a city");
  });
});
