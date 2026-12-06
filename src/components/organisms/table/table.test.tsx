import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Table from "./index";

afterEach(cleanup);

const rows = Array.from({ length: 23 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));

const bodyRows = (container: HTMLElement) => container.querySelectorAll("tbody tr");

describe("Table", () => {
  it("renders headers and every row without pagination", () => {
    const { container } = render(<Table headers={["Id", "Name"]} rows={rows.slice(0, 4)} />);
    expect(container.querySelectorAll("thead th").length).toBe(2);
    expect(bodyRows(container).length).toBe(4);
    expect(screen.getByText("Item 4")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBe(null);
  });

  it("paginates rows with the Pagination component", () => {
    const { container } = render(<Table headers={["Id", "Name"]} rows={rows} pagination={{ pageSize: 5 }} />);
    expect(bodyRows(container).length).toBe(5);
    expect(screen.getByText("Item 1")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Item 6")).toBeTruthy();
    expect(screen.queryByText("Item 1")).toBe(null);

    fireEvent.click(screen.getByRole("button", { name: "Page 5" }));
    expect(bodyRows(container).length).toBe(3);
    expect(screen.getByText("Item 23")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("changes the page size and goes back to the first page", () => {
    const { container } = render(<Table headers={["Id", "Name"]} rows={rows} pagination={{ pageSize: 5 }} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(screen.getByText("Item 11")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Rows"), { target: { value: "20" } });
    expect(bodyRows(container).length).toBe(20);
    expect(screen.getByText("Item 1")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("button", { name: "Page 3" })).toBe(null);
  });

  it("defaults to 10 rows per page", () => {
    const { container } = render(<Table rows={rows} pagination={{}} />);
    expect(bodyRows(container).length).toBe(10);
  });
});
