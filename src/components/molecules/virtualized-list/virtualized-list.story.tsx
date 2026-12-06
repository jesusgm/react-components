import { useState } from "react";
import VirtualizedList from "./lista";

export default { title: "Molecules/Virtualized List", component: VirtualizedList };

export const TenThousandRows = () => {
  const [rows, setRows] = useState(() => Array.from({ length: 10000 }, (_, i) => ({ index: i, value: i })));
  const increment = (index: number) =>
    setRows((prev) => prev.map((row) => (row.index === index ? { ...row, value: row.value + 1 } : row)));
  return <VirtualizedList rows={rows} increment={increment} height={400} />;
};
