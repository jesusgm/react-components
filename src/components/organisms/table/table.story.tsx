import Table from "./index";

export default {
  title: "Organisms/Table",
  component: Table,
};

const rows = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  status: ["Active", "Pending", "Archived"][i % 3],
}));

export const WithPagination = () => (
  <Table headers={["Id", "Name", "Status"]} rows={rows} pagination={{ pageSize: 5 }} />
);

export const Simple = () => <Table headers={["Id", "Name", "Status"]} rows={rows.slice(0, 4)} />;
