import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

/** Series colors, in order, taken from the design system. */
const SERIES_TOKENS = [
  "--color-primary",
  "--color-info",
  "--color-success",
  "--color-warning",
  "--color-danger",
  "--color-text-muted",
];

const readToken = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Reads design tokens and re-reads them when the theme changes. */
function useChartTheme() {
  const read = () => ({
    series: SERIES_TOKENS.map(readToken),
    text: readToken("--color-text-muted"),
    grid: readToken("--color-border"),
    font: readToken("--font-sans"),
  });
  const [theme, setTheme] = useState(read);

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

const propTypes = {
  /** Category labels */
  labels: PropTypes.arrayOf(PropTypes.string),
  /** Datasets: { label, data } (colors are assigned from the design system) */
  datasets: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, data: PropTypes.arrayOf(PropTypes.number) })),
};

const defaultLabels = ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"];
const defaultDatasets = [{ label: "# of Votes", data: [12, 19, 3, 5, 2, 3] }];

function Chart({ labels = defaultLabels, datasets = defaultDatasets }) {
  const theme = useChartTheme();

  const data = {
    labels,
    datasets: datasets.map((ds, i) => {
      const color = theme.series[i % theme.series.length];
      return { borderWidth: 0, borderRadius: 4, ...ds, backgroundColor: color, borderColor: color };
    }),
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { labels: { color: theme.text, font: { family: theme.font } } },
    },
    scales: {
      x: { ticks: { color: theme.text, font: { family: theme.font } }, grid: { color: theme.grid } },
      y: { beginAtZero: true, ticks: { color: theme.text, font: { family: theme.font } }, grid: { color: theme.grid } },
    },
  };

  return (
    <div className="ds-chart">
      <Bar data={data} options={options} />
    </div>
  );
}

Chart.propTypes = propTypes;

export default Chart;
