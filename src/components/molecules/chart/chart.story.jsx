import React from "react";
import Chart from "./index";

export default { title: "Molecules/Chart", component: Chart };

export const Bar = () => <Chart />;

export const MultipleSeries = () => (
  <Chart
    labels={["Q1", "Q2", "Q3", "Q4"]}
    datasets={[
      { label: "2025", data: [12, 19, 14, 22] },
      { label: "2026", data: [16, 21, 18, 27] },
      { label: "Objetivo", data: [15, 20, 20, 25] },
    ]}
  />
);
