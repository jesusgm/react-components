import React from "react";
import Table from "./index";

export default {
  title: "Organisms/Table",
  component: Table,
};

const rows = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  name: `Elemento ${i + 1}`,
  status: ["Activo", "Pendiente", "Archivado"][i % 3],
}));

export const WithPagination = () => (
  <Table headers={["Id", "Nombre", "Estado"]} rows={rows} pagination={{ pageSize: 5 }} />
);

export const Simple = () => <Table headers={["Id", "Nombre", "Estado"]} rows={rows.slice(0, 4)} />;
