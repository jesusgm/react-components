import { useState } from "react";
import Pagination from "./index";

export default {
  title: "Molecules/Pagination",
  component: Pagination,
  args: { pageCount: 10, defaultPage: 1, siblingCount: 1, boundaryCount: 1 },
  argTypes: {
    siblingCount: { control: { type: "number", min: 0, max: 3 } },
    boundaryCount: { control: { type: "number", min: 0, max: 3 } },
  },
};

export const Playground = {};

export const FewPages = { args: { pageCount: 4 } };

export const ManyPages = { args: { pageCount: 50, defaultPage: 25 } };

export const MoreSiblings = { args: { pageCount: 50, defaultPage: 25, siblingCount: 2, boundaryCount: 2 } };

export const Disabled = { args: { pageCount: 10, disabled: true } };

export const Controlled = () => {
  const [page, setPage] = useState(3);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <Pagination page={page} onChange={setPage} pageCount={20} />
      <span>Current page: {page}</span>
    </div>
  );
};

export const CustomLabels = {
  args: {
    pageCount: 8,
    labels: { previous: "Back", next: "Forward", page: (n: number) => `Go to results page ${n}`, nav: "Search results pages" },
  },
};
