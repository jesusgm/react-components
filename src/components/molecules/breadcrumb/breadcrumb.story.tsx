import Breadcrumb from "./index";

const items = [
  { label: "Home", href: "#" },
  { label: "Spain", href: "#spain" },
  { label: "Catalonia", href: "#catalonia" },
  { label: "Barcelona", href: "#barcelona" },
  { label: "Eixample", href: "#eixample" },
  { label: "Hotel Example" },
];

export default {
  title: "Molecules/Breadcrumb",
  component: Breadcrumb,
  args: { items, separator: "/" },
};

export const Playground = {};

export const CustomSeparator = { args: { separator: "›" } };

export const Collapsed = { args: { maxItems: 3 } };

export const WithButtons = {
  args: {
    items: [
      { label: "Dashboard", onClick: () => alert("Dashboard") },
      { label: "Bookings", onClick: () => alert("Bookings") },
      { label: "Details" },
    ],
  },
};
