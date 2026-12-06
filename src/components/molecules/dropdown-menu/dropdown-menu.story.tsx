import { useState } from "react";
import Button from "../../atoms/button";
import Icon from "../../atoms/icon";
import DropdownMenu, { type DropdownMenuItem } from "./index";

export default {
  title: "Molecules/Dropdown Menu",
  component: DropdownMenu,
  args: { placement: "bottom-start" },
  argTypes: {
    placement: {
      control: "select",
      options: ["bottom-start", "bottom", "bottom-end", "top-start", "top", "top-end", "left", "right"],
    },
  },
};

const log = (label: string) => () => console.log(`Selected: ${label}`);

const items: DropdownMenuItem[] = [
  { type: "label", label: "File" },
  { id: "new", label: "New file", onSelect: log("New file") },
  { id: "open", label: "Open…", onSelect: log("Open") },
  { id: "save", label: "Save", onSelect: log("Save") },
  { id: "export", label: "Export (soon)", disabled: true },
  { type: "separator" },
  { id: "delete", label: "Delete", danger: true, onSelect: log("Delete") },
];

const pad = { padding: "var(--space-8)" };

export const Playground = (args: { placement: "bottom-start" }) => (
  <div style={pad}>
    <DropdownMenu {...args} items={items} trigger={<Button>Actions</Button>} />
  </div>
);

export const WithIcons = () => (
  <div style={pad}>
    <DropdownMenu
      trigger={<Button variant="primary">Options</Button>}
      items={[
        { id: "edit", label: "Edit", icon: <Icon font="bootstrap" name="pencil" /> },
        { id: "copy", label: "Duplicate", icon: <Icon font="bootstrap" name="files" /> },
        { type: "separator" },
        { id: "remove", label: "Remove", icon: <Icon font="bootstrap" name="trash" />, danger: true },
      ]}
    />
  </div>
);

export const Controlled = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("nothing");
  return (
    <div style={pad}>
      <DropdownMenu
        open={open}
        onOpenChange={setOpen}
        trigger={<Button>Menu ({open ? "open" : "closed"})</Button>}
        items={["Apple", "Banana", "Cherry"].map((fruit) => ({
          id: fruit,
          label: fruit,
          onSelect: () => setLast(fruit),
        }))}
      />
      <p>Last selected: {last}</p>
    </div>
  );
};

/** Rendered already open, to review the menu panel. */
export const Open = () => (
  <div style={pad}>
    <DropdownMenu items={items} defaultOpen trigger={<Button>Actions</Button>} />
  </div>
);
