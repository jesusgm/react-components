import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Text, { Heading } from "./index";

afterEach(cleanup);

describe("Heading", () => {
  it("renders the right heading level", () => {
    render(<Heading level={3}>Title</Heading>);
    const h = screen.getByRole("heading", { level: 3, name: "Title" });
    expect(h.tagName).toBe("H3");
    expect(h.className).toContain("ds-heading--2xl");
  });

  it("defaults to h2", () => {
    render(<Heading>Title</Heading>);
    expect(screen.getByRole("heading").tagName).toBe("H2");
  });

  it("allows a size override", () => {
    render(
      <Heading level={1} size="sm">
        Small
      </Heading>,
    );
    const h = screen.getByRole("heading", { level: 1 });
    expect(h.className).toContain("ds-heading--sm");
    expect(h.className).not.toContain("ds-heading--4xl");
  });
});

describe("Text", () => {
  it("renders a paragraph by default", () => {
    render(<Text data-testid="t">Hello</Text>);
    const el = screen.getByTestId("t");
    expect(el.tagName).toBe("P");
    expect(el.className).toContain("ds-text--md");
    expect(el.className).toContain("ds-text--tone-default");
    expect(el.className).toContain("ds-text--weight-regular");
  });

  it("renders the element given in `as` and applies modifiers", () => {
    render(
      <Text as="span" size="sm" tone="danger" weight="bold" truncate data-testid="t">
        Error
      </Text>,
    );
    const el = screen.getByTestId("t");
    expect(el.tagName).toBe("SPAN");
    expect(el.className).toContain("ds-text--sm");
    expect(el.className).toContain("ds-text--tone-danger");
    expect(el.className).toContain("ds-text--weight-bold");
    expect(el.className).toContain("ds-text--truncate");
  });

  it("supports htmlFor when rendered as label", () => {
    render(
      <>
        <Text as="label" htmlFor="name">
          Name
        </Text>
        <input id="name" />
      </>,
    );
    expect(screen.getByLabelText("Name").tagName).toBe("INPUT");
  });
});
