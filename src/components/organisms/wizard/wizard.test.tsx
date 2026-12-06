import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Wizard, { type WizardStep } from "./index";

afterEach(cleanup);

const makeSteps = (overrides: Partial<Record<number, Partial<WizardStep>>> = {}): WizardStep[] =>
  ["One", "Two", "Three"].map((title, i) => ({
    id: title.toLowerCase(),
    title,
    content: <p>Content {title}</p>,
    ...overrides[i],
  }));

const stepButton = (name: string) => screen.getByRole("button", { name: new RegExp(`^\\d?\\s*${name}`) });
const flush = () => act(async () => {});

describe("Wizard", () => {
  it("renders the first step with aria-current and a labelled list", () => {
    render(<Wizard steps={makeSteps()} />);
    expect(screen.getByRole("list", { name: "Progress" }).tagName).toBe("OL");
    expect(screen.getByText("Content One")).toBeTruthy();
    expect(stepButton("One").getAttribute("aria-current")).toBe("step");
    expect((screen.getByRole("button", { name: "Back" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("navigates with Next and Back and marks steps completed", async () => {
    const onStepChange = vi.fn();
    const { container } = render(<Wizard steps={makeSteps()} onStepChange={onStepChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await flush();
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("Content Two")).toBeTruthy();
    expect(stepButton("Two").getAttribute("aria-current")).toBe("step");
    expect(container.querySelectorAll(".ds-wizard__step--completed").length).toBe(1);
    expect(screen.getByText(/completed/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Content One")).toBeTruthy();
  });

  it("blocks Next when validate returns false", async () => {
    const validate = vi.fn(() => false);
    render(<Wizard steps={makeSteps({ 0: { validate } })} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await flush();
    expect(validate).toHaveBeenCalled();
    expect(screen.getByText("Content One")).toBeTruthy();
  });

  it("supports async validation", async () => {
    let resolve!: (v: boolean) => void;
    const validate = () => new Promise<boolean>((r) => (resolve = r));
    render(<Wizard steps={makeSteps({ 0: { validate } })} />);
    const next = screen.getByRole("button", { name: "Next" }) as HTMLButtonElement;
    fireEvent.click(next);
    await flush();
    expect(next.disabled).toBe(true);
    await act(async () => resolve(true));
    expect(screen.getByText("Content Two")).toBeTruthy();
  });

  it("calls onFinish on the last step", async () => {
    const onFinish = vi.fn();
    render(<Wizard steps={makeSteps()} defaultActiveStep={2} onFinish={onFinish} />);
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    await flush();
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it("does not call onFinish when the last step fails validation", async () => {
    const onFinish = vi.fn();
    render(<Wizard steps={makeSteps({ 2: { validate: () => false } })} defaultActiveStep={2} onFinish={onFinish} />);
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    await flush();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("prevents jumping ahead to unvisited steps when linear", async () => {
    render(<Wizard steps={makeSteps()} />);
    expect((stepButton("Three") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await flush();
    fireEvent.click(stepButton("One"));
    await flush();
    expect(screen.getByText("Content One")).toBeTruthy();
    // Step two was visited, so it can be reached again from the indicator
    fireEvent.click(stepButton("Two"));
    await flush();
    expect(screen.getByText("Content Two")).toBeTruthy();
  });

  it("allows jumping to any step when not linear", async () => {
    render(<Wizard steps={makeSteps()} linear={false} />);
    fireEvent.click(stepButton("Three"));
    await flush();
    expect(screen.getByText("Content Three")).toBeTruthy();
  });

  it("works controlled", async () => {
    const onStepChange = vi.fn();
    render(<Wizard steps={makeSteps()} activeStep={1} onStepChange={onStepChange} />);
    expect(screen.getByText("Content Two")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await flush();
    expect(onStepChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("Content Two")).toBeTruthy();
  });

  it("accepts custom labels", () => {
    render(<Wizard steps={makeSteps()} labels={{ next: "Continue", back: "Previous", steps: "Signup" }} />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Signup" })).toBeTruthy();
  });

  it("labels the content panel with the step title", () => {
    render(<Wizard steps={makeSteps()} />);
    expect(screen.getByRole("group", { name: "One" })).toBeTruthy();
  });
});
