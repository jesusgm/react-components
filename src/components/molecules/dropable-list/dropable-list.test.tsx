import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import DropableList from "./index";

afterEach(cleanup);

it("shows the empty text when there are no items", () => {
  render(<DropableList value={[]} />);
  expect(screen.getByText("Drag items here")).toBeTruthy();
});

it("removes items with the default English label", () => {
  render(<DropableList value={[{ id: 1, name: "Item 1" }]} />);
  fireEvent.click(screen.getByRole("button", { name: "Remove Item 1" }));
  expect(screen.queryByText("Item 1")).toBeNull();
  expect(screen.getByText("Drag items here")).toBeTruthy();
});

it("accepts a custom remove label", () => {
  render(<DropableList value={[{ id: 2, name: "Item 2" }]} removeLabel="Delete" />);
  expect(screen.getByRole("button", { name: "Delete Item 2" })).toBeTruthy();
});
