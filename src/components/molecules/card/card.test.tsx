import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Card, { CardBody, CardFooter, CardHeader, CardMedia } from "./index";

afterEach(cleanup);

describe("Card", () => {
  it("renders a div by default with variant and padding classes", () => {
    const { container } = render(<Card>content</Card>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe("DIV");
    expect(root.className).toContain("ds-card--outlined");
    expect(root.className).toContain("ds-card--padding-md");
  });

  it("renders as article or section", () => {
    const { container, rerender } = render(<Card as="article">x</Card>);
    expect(container.firstElementChild?.tagName).toBe("ARTICLE");
    rerender(<Card as="section" aria-label="Summary">x</Card>);
    expect(screen.getByRole("region", { name: "Summary" }).tagName).toBe("SECTION");
  });

  it("forwards props and className", () => {
    const onClick = vi.fn();
    render(
      <Card interactive className="extra" data-testid="card" onClick={onClick}>
        x
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card.className).toContain("extra");
    expect(card.className).toContain("ds-card--interactive");
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalled();
  });

  it("renders the sub-components", () => {
    render(
      <Card>
        <CardMedia src="/a.png" alt="A hotel" />
        <CardHeader title="Title" subtitle="Subtitle" actions={<button>More</button>} />
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    expect(screen.getByRole("img", { name: "A hotel" }).getAttribute("src")).toBe("/a.png");
    expect(screen.getByText("Title")).toBeTruthy();
    expect(screen.getByText("Subtitle")).toBeTruthy();
    expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    expect(screen.getByText("Body").className).toContain("ds-card__body");
    expect(screen.getByText("Footer").className).toContain("ds-card__footer");
  });
});
