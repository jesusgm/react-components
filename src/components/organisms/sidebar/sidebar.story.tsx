import { useState, type ComponentType } from "react";
import Sidebar, { type SidebarItem } from "./index";
import Icon from "../../atoms/icon";

const items: SidebarItem[] = [
  { id: "home", label: "Home", icon: <Icon name="home" /> },
  { id: "inbox", label: "Inbox", icon: <Icon name="inbox" />, badge: 12 },
  {
    id: "projects",
    label: "Projects",
    icon: <Icon name="folder" />,
    children: [
      { id: "alpha", label: "Alpha" },
      { id: "beta", label: "Beta" },
      {
        id: "archive",
        label: "Archive",
        children: [
          { id: "2023", label: "2023" },
          { id: "2024", label: "2024" },
        ],
      },
    ],
  },
  { id: "reports", label: "Reports", icon: <Icon name="chart-bar" />, href: "#reports" },
  { id: "settings", label: "Settings", icon: <Icon name="cog" /> },
];

const frame = { height: 480, display: "flex", border: "1px solid var(--color-border)" };

export default {
  title: "Organisms/Sidebar",
  component: Sidebar,
  args: { items, activeId: "beta" },
  decorators: [
    (Story: ComponentType) => (
      <div style={frame}>
        <Story />
      </div>
    ),
  ],
};

export const Playground = {};

export const Interactive = () => {
  const [active, setActive] = useState("home");
  return (
    <Sidebar
      items={items}
      activeId={active}
      onNavigate={(item) => setActive(item.id)}
      header={<strong>Acme</strong>}
      footer={<span>v1.0.0</span>}
    />
  );
};

export const Collapsed = () => <Sidebar items={items} activeId="inbox" defaultCollapsed header={<strong>A</strong>} />;

export const ControlledCollapse = () => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <>
      <Sidebar items={items} activeId="alpha" collapsed={collapsed} onCollapsedChange={setCollapsed} />
      <div style={{ padding: "var(--space-4)" }}>Collapsed: {String(collapsed)}</div>
    </>
  );
};

export const NotCollapsible = () => <Sidebar items={items} activeId="home" collapsible={false} />;
